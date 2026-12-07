import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/* ------------------------------------------------------------------ *
 * Authored lathe profile, a real vessel wall rather than a solid cylinder.
 * Coordinates are (radius, height); the surface is traversed from the
 * centre of the underside, out across the foot, up the outer wall, over
 * the rolled lip, then back down the inner wall to the cavity floor.
 * Two matching lathes let the exterior wear brand glaze while the
 * interior keeps a warm off-white liner.
 * ------------------------------------------------------------------ */
const OUTER_PROFILE = [
  [0.0, -0.985],
  [0.28, -0.985],
  [0.52, -0.99],
  [0.62, -1.0],
  [0.67, -0.998],
  [0.7, -0.972],
  [0.72, -0.93],
  [0.75, -0.87],
  [0.79, -0.76],
  [0.83, -0.58],
  [0.87, -0.32],
  [0.895, -0.02],
  [0.915, 0.3],
  [0.93, 0.6],
  [0.94, 0.8],
  [0.948, 0.88],
  [0.956, 0.925],
  [0.952, 0.958],
  [0.93, 0.982],
  [0.9, 0.985],
  [0.875, 0.96],
  [0.867, 0.925],
  [0.864, 0.895],
].map(([x, y]) => new THREE.Vector2(x, y));

const INNER_PROFILE = [
  [0.864, 0.9],
  [0.858, 0.84],
  [0.845, 0.6],
  [0.828, 0.3],
  [0.808, 0.0],
  [0.785, -0.32],
  [0.755, -0.6],
  [0.72, -0.76],
  [0.675, -0.83],
  [0.6, -0.865],
  [0.4, -0.88],
  [0.0, -0.885],
].map(([x, y]) => new THREE.Vector2(x, y));

const GOLD_PROFILE = [
  [0.957, 0.897],
  [0.963, 0.923],
  [0.962, 0.948],
  [0.95, 0.972],
].map(([x, y]) => new THREE.Vector2(x, y));

const INITIAL_YAW = 0.26;
const TILT_MIN = -0.2;
const TILT_MAX = 0.26;
const STEAM_COUNT = 38;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/* --------------------------- procedural maps ----------------------- */

function makeRoughnessTexture() {
  const size = 128;
  const coarse = 16;
  const grid = new Float32Array(coarse * coarse);
  for (let i = 0; i < grid.length; i += 1) grid[i] = Math.random();

  const data = new Uint8Array(size * size * 4);
  const smooth = (t) => t * t * (3 - 2 * t);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const gx = (x / size) * coarse;
      const gy = (y / size) * coarse;
      const x0 = Math.floor(gx);
      const y0 = Math.floor(gy);
      const tx = smooth(gx - x0);
      const ty = smooth(gy - y0);
      const at = (ix, iy) => grid[((iy + coarse) % coarse) * coarse + ((ix + coarse) % coarse)];
      const top = at(x0, y0) * (1 - tx) + at(x0 + 1, y0) * tx;
      const bottom = at(x0, y0 + 1) * (1 - tx) + at(x0 + 1, y0 + 1) * tx;
      const value = 214 + (top * (1 - ty) + bottom * ty) * 40 + Math.random() * 5;
      const index = (y * size + x) * 4;
      data[index] = value;
      data[index + 1] = value;
      data[index + 2] = value;
      data[index + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 2);
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

function makeSoftSpriteTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);
  const gradient = ctx.createRadialGradient(64, 64, 2, 64, 64, 63);
  gradient.addColorStop(0, 'rgba(255,252,242,0.85)');
  gradient.addColorStop(0.28, 'rgba(232,246,250,0.46)');
  gradient.addColorStop(0.62, 'rgba(214,238,246,0.14)');
  gradient.addColorStop(1, 'rgba(200,230,240,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makeCoffeeTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(256, 256, 6, 256, 256, 256);
  gradient.addColorStop(0, '#1d100a');
  gradient.addColorStop(0.52, '#2c1810');
  gradient.addColorStop(0.82, '#4a2918');
  gradient.addColorStop(0.95, '#8c5a30');
  gradient.addColorStop(1, '#b07b46');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  ctx.translate(256, 256);
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.ellipse(0, 0, 92 + i * 30, 78 + i * 27, i * 0.7, 0, Math.PI * 1.65);
    ctx.strokeStyle = `rgba(214,156,92,${0.05 - i * 0.007})`;
    ctx.lineWidth = 7 + i * 2;
    ctx.stroke();
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function drawBadgeText(ctx, width, height) {
  ctx.clearRect(0, 0, width, height);
  const text = 'MUGUNION';
  const fontSize = Math.round(height * 0.35);
  ctx.font = `600 ${fontSize}px Inter, Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const tracking = fontSize * 0.2;
  const widths = Array.from(text, (char) => ctx.measureText(char).width);
  const total = widths.reduce((sum, w) => sum + w, 0) + tracking * (text.length - 1);
  const centerY = height / 2;

  const paint = (offsetY, fillStyle) => {
    let cursor = (width - total) / 2;
    ctx.fillStyle = fillStyle;
    Array.from(text).forEach((char, i) => {
      ctx.fillText(char, cursor + widths[i] / 2, centerY + offsetY);
      cursor += widths[i] + tracking;
    });
  };

  // Three passes fake a stamped, lightly raised gold mark.
  paint(3, 'rgba(18,10,0,0.42)');
  const shine = ctx.createLinearGradient(0, centerY - fontSize * 0.6, 0, centerY + fontSize * 0.6);
  shine.addColorStop(0, '#fff2bc');
  shine.addColorStop(0.42, '#fcd800');
  shine.addColorStop(0.72, '#b8871d');
  shine.addColorStop(1, '#e8c24a');
  paint(0, shine);
  paint(-1.5, 'rgba(255,249,216,0.22)');
}

function makeBadgeTexture() {
  const width = 1024;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  drawBadgeText(ctx, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return { texture, redraw: () => drawBadgeText(ctx, width, height) };
}

function makeShadowTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(128, 128, 4, 128, 128, 126);
  gradient.addColorStop(0, 'rgba(0,0,0,0.72)');
  gradient.addColorStop(0.34, 'rgba(0,0,0,0.44)');
  gradient.addColorStop(0.72, 'rgba(0,0,0,0.1)');
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

const STEAM_VERTEX_SHADER = `
  attribute float aSize;
  attribute float aAlpha;
  uniform float uScale;
  varying float vAlpha;
  void main() {
    vAlpha = aAlpha;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = clamp(aSize * uScale / max(0.001, -mvPosition.z), 1.0, 220.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const STEAM_FRAGMENT_SHADER = `
  uniform sampler2D uMap;
  varying float vAlpha;
  void main() {
    vec4 texel = texture2D(uMap, gl_PointCoord);
    float alpha = texel.a * vAlpha;
    if (alpha < 0.002) discard;
    gl_FragColor = vec4(texel.rgb, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const STYLES = `
  @keyframes mugunion-telemetry-pulse {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.42; transform: scale(0.72); }
  }
  .mugunion-telemetry-dot { animation: mugunion-telemetry-pulse 2.6s ease-in-out infinite; }
  .mugunion-static .mugunion-telemetry-dot { animation: none; }
  .mugunion-viewer:focus-visible { outline: 3px solid #f4781e; outline-offset: 4px; }
  @media (prefers-reduced-motion: reduce) {
    .mugunion-telemetry-dot { animation: none; }
  }
  @media (max-width: 640px) {
    .mugunion-hint { font-size: 13px !important; padding: 7px 12px !important; }
    .mugunion-hud { font-size: 13px !important; padding: 8px 10px !important; }
  }
`;

const hudStyle = {
  position: 'absolute',
  top: 18,
  right: 18,
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  maxWidth: 'calc(100% - 36px)',
  background: '#003750',
  color: '#E6F6FA',
  borderLeft: '3px solid #FCD800',
  borderRadius: 3,
  padding: '10px 14px',
  fontFamily: '"General Sans", Arial, sans-serif',
  fontSize: 13,
  lineHeight: 1.3,
  pointerEvents: 'auto',
};

const hintStyle = {
  position: 'absolute',
  top: 70,
  right: 18,
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  whiteSpace: 'nowrap',
  background: '#0E0E0E',
  color: '#E6F6FA',
  border: '1px solid rgba(0,166,202,0.4)',
  borderRadius: 999,
  padding: '8px 16px',
  fontFamily: '"General Sans", Arial, sans-serif',
  fontSize: 13,
  fontWeight: 500,
  letterSpacing: 0,
  pointerEvents: 'none',
  transition: 'opacity 260ms ease',
};

export default function ThreeMugViewer({ mugColor = '#004364', onRotate, reducedMotion = false, scrollRotation = null }) {
  const containerRef = useRef(null);
  const apiRef = useRef(null);
  const onRotateRef = useRef(onRotate);
  const reducedMotionRef = useRef(reducedMotion);
  const scrollRotationRef = useRef(scrollRotation);
  const initialColorRef = useRef(mugColor);
  const [isHovered, setIsHovered] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    onRotateRef.current = onRotate;
    reducedMotionRef.current = reducedMotion;
    scrollRotationRef.current = scrollRotation;
  }, [onRotate, reducedMotion, scrollRotation]);

  // A prop change flips the render loop to (or out of) its single static frame.
  useEffect(() => {
    apiRef.current?.setReducedMotion?.(reducedMotion);
  }, [reducedMotion]);

  // Scroll-linked product turn (up to 300° across the staged narrative).
  useEffect(() => {
    apiRef.current?.setScrollRotation?.(scrollRotation);
  }, [scrollRotation]);

  // Colour changes only update the glaze; the WebGL scene is built once.
  useEffect(() => {
    apiRef.current?.setColor?.(mugColor);
  }, [mugColor]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let disposed = false;
    let teardown = null;
    const api = { resize: null };

    const init = (width, height) => {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
      camera.position.set(0, 1.35, 4.5);
      camera.lookAt(0, 0.12, 0);

      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setClearAlpha(0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFShadowMap;
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.cursor = 'grab';
      renderer.domElement.style.touchAction = 'pan-y';
      container.appendChild(renderer.domElement);

      // Studio IBL: real soft-box reflections in the glaze, no network assets.
      const pmrem = new THREE.PMREMGenerator(renderer);
      const room = new RoomEnvironment();
      const envTarget = pmrem.fromScene(room, 0.04);
      scene.environment = envTarget.texture;
      scene.environmentIntensity = 0.92;
      room.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
      pmrem.dispose();

      const ambient = new THREE.AmbientLight(0xffffff, 0.28);
      scene.add(ambient);

      const key = new THREE.DirectionalLight(0xfff1dc, 3.1); // warm key, ~5200 K
      key.position.set(4.5, 7, 5);
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.camera.near = 0.5;
      key.shadow.camera.far = 20;
      key.shadow.camera.left = -3;
      key.shadow.camera.right = 3;
      key.shadow.camera.top = 3;
      key.shadow.camera.bottom = -3;
      key.shadow.bias = -0.0006;
      key.shadow.normalBias = 0.02;
      key.shadow.radius = 4;
      scene.add(key);

      const fill = new THREE.DirectionalLight(0x00a6ca, 1.25); // cyan fill
      fill.position.set(-5, 2.2, 4);
      scene.add(fill);

      const rim = new THREE.DirectionalLight(0xfcd800, 1.15); // warm yellow rim
      rim.position.set(-3, 4, -5);
      scene.add(rim);

      /* ---------------------------- the vessel ----------------------- */
      const mugGroup = new THREE.Group();
      scene.add(mugGroup);

      const roughnessMap = makeRoughnessTexture();
      const glaze = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(initialColorRef.current),
        roughness: 0.24,
        roughnessMap,
        metalness: 0.02,
        clearcoat: 0.92,
        clearcoatRoughness: 0.075,
        reflectivity: 0.62,
        envMapIntensity: 1.15,
      });
      const liner = new THREE.MeshPhysicalMaterial({
        color: 0xf7f5ef,
        roughness: 0.3,
        metalness: 0,
        clearcoat: 0.45,
        clearcoatRoughness: 0.16,
        envMapIntensity: 0.85,
      });
      const gold = new THREE.MeshStandardMaterial({
        color: 0xf1cd55,
        metalness: 0.9,
        roughness: 0.22,
        side: THREE.DoubleSide,
        envMapIntensity: 1.4,
      });

      const outerGeo = new THREE.LatheGeometry(OUTER_PROFILE, 128);
      const innerGeo = new THREE.LatheGeometry(INNER_PROFILE, 128);
      const outerMesh = new THREE.Mesh(outerGeo, glaze);
      outerMesh.castShadow = true;
      outerMesh.receiveShadow = true;
      const innerMesh = new THREE.Mesh(innerGeo, liner);
      innerMesh.receiveShadow = true;
      mugGroup.add(outerMesh, innerMesh);

      // Handle: a swept oval strap with its ends buried inside the wall.
      const handleCurve = new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(0.86, 0.62, 0),
          new THREE.Vector3(1.05, 0.66, 0),
          new THREE.Vector3(1.32, 0.59, 0),
          new THREE.Vector3(1.55, 0.39, 0),
          new THREE.Vector3(1.62, 0.04, 0),
          new THREE.Vector3(1.55, -0.35, 0),
          new THREE.Vector3(1.32, -0.59, 0),
          new THREE.Vector3(1.05, -0.65, 0),
          new THREE.Vector3(0.76, -0.6, 0),
        ],
        false,
        'catmullrom',
        0.5,
      );
      const handleSegments = 88;
      const handleRadial = 18;
      const handleGeo = new THREE.TubeGeometry(handleCurve, handleSegments, 0.105, handleRadial, false);
      // Flares the swept tube down to a hair at each attachment so it
      // disappears into the wall without a visible cap or glued-on pad.
      const handlePositions = handleGeo.attributes.position;
      const curvePoint = new THREE.Vector3();
      for (let ring = 0; ring <= handleSegments; ring += 1) {
        const t = ring / handleSegments;
        const taper = clamp(Math.min(t, 1 - t) / 0.12, 0, 1);
        const scale = 0.32 + 0.68 * taper;
        handleCurve.getPointAt(t, curvePoint);
        for (let side = 0; side <= handleRadial; side += 1) {
          const index = ring * (handleRadial + 1) + side;
          handlePositions.setXYZ(
            index,
            curvePoint.x + (handlePositions.getX(index) - curvePoint.x) * scale,
            curvePoint.y + (handlePositions.getY(index) - curvePoint.y) * scale,
            curvePoint.z + (handlePositions.getZ(index) - curvePoint.z) * scale,
          );
        }
      }
      handlePositions.needsUpdate = true;
      handleGeo.computeVertexNormals();
      const handleMesh = new THREE.Mesh(handleGeo, glaze);
      handleMesh.scale.z = 0.86;
      handleMesh.castShadow = true;
      handleMesh.receiveShadow = true;
      mugGroup.add(handleMesh);

      // Gilded lip and a whisper of gold at the foot.
      const bandGeo = new THREE.LatheGeometry(GOLD_PROFILE, 128);
      const bandMesh = new THREE.Mesh(bandGeo, gold);
      mugGroup.add(bandMesh);
      const footGeo = new THREE.TorusGeometry(0.665, 0.009, 8, 96);
      const footMesh = new THREE.Mesh(footGeo, gold);
      footMesh.rotation.x = Math.PI / 2;
      footMesh.position.y = -0.994;
      mugGroup.add(footMesh);

      // Embossed wordmark on a curved patch hugging the front wall.
      const badge = makeBadgeTexture();
      const badgeGeo = new THREE.CylinderGeometry(0.914, 0.914, 0.25, 64, 1, true, -0.52, 1.04);
      const badgeMaterial = new THREE.MeshStandardMaterial({
        map: badge.texture,
        transparent: true,
        metalness: 0.72,
        roughness: 0.3,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        envMapIntensity: 1.3,
      });
      const badgeMesh = new THREE.Mesh(badgeGeo, badgeMaterial);
      badgeMesh.position.y = -0.08;
      mugGroup.add(badgeMesh);

      // The liquid lives in its own group so it stays level while the cup tilts.
      const liquidGroup = new THREE.Group();
      scene.add(liquidGroup);
      const coffeeGeo = new THREE.CircleGeometry(0.846, 96);
      coffeeGeo.rotateX(-Math.PI / 2);
      const coffeePositions = coffeeGeo.attributes.position;
      for (let i = 0; i < coffeePositions.count; i += 1) {
        const x = coffeePositions.getX(i);
        const z = coffeePositions.getZ(i);
        const radial = Math.sqrt(x * x + z * z) / 0.846;
        coffeePositions.setY(i, 0.005 + 0.036 * Math.pow(radial, 12));
      }
      coffeePositions.needsUpdate = true;
      coffeeGeo.computeVertexNormals();
      const coffeeTexture = makeCoffeeTexture();
      const coffeeMaterial = new THREE.MeshPhysicalMaterial({
        map: coffeeTexture,
        color: 0xffffff,
        roughness: 0.13,
        metalness: 0.12,
        clearcoat: 0.7,
        clearcoatRoughness: 0.09,
        envMapIntensity: 1.25,
      });
      const coffeeMesh = new THREE.Mesh(coffeeGeo, coffeeMaterial);
      coffeeMesh.position.y = 0.6;
      liquidGroup.add(coffeeMesh);

      // Soft contact shadow, independent of the WebGL shadow map.
      const shadowTexture = makeShadowTexture();
      const shadowGeo = new THREE.CircleGeometry(1, 64);
      const shadowMaterial = new THREE.MeshBasicMaterial({
        map: shadowTexture,
        color: 0x041a24,
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
      });
      const shadowMesh = new THREE.Mesh(shadowGeo, shadowMaterial);
      shadowMesh.rotation.x = -Math.PI / 2;
      shadowMesh.position.y = -1.007;
      shadowMesh.scale.set(1.75, 0.62, 1);
      scene.add(shadowMesh);

      /* ------------------------------- steam -------------------------- */
      const steamTexture = makeSoftSpriteTexture();
      const steamMaterial = new THREE.ShaderMaterial({
        uniforms: {
          uMap: { value: steamTexture },
          uScale: { value: 800 },
        },
        vertexShader: STEAM_VERTEX_SHADER,
        fragmentShader: STEAM_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const steamGeometry = new THREE.BufferGeometry();
      const steamPositions = new Float32Array(STEAM_COUNT * 3);
      const steamSizes = new Float32Array(STEAM_COUNT);
      const steamAlphas = new Float32Array(STEAM_COUNT);
      const steamState = [];
      for (let i = 0; i < STEAM_COUNT; i += 1) {
        steamState.push({
          life: Math.random(),
          speed: 0.16 + Math.random() * 0.16,
          phase: Math.random() * Math.PI * 2,
          freq: 0.9 + Math.random() * 1.1,
          baseX: (Math.random() - 0.5) * 0.4,
          baseZ: (Math.random() - 0.5) * 0.4,
          drift: (Math.random() - 0.5) * 0.24,
        });
      }
      steamGeometry.setAttribute('position', new THREE.BufferAttribute(steamPositions, 3));
      steamGeometry.setAttribute('aSize', new THREE.BufferAttribute(steamSizes, 1));
      steamGeometry.setAttribute('aAlpha', new THREE.BufferAttribute(steamAlphas, 1));
      const steam = new THREE.Points(steamGeometry, steamMaterial);
      steam.frustumCulled = false;
      scene.add(steam);

      const updateSteam = (elapsed, delta) => {
        for (let i = 0; i < STEAM_COUNT; i += 1) {
          const particle = steamState[i];
          if (delta > 0) {
            particle.life += delta * particle.speed;
            if (particle.life > 1) {
              particle.life -= 1;
              particle.baseX = (Math.random() - 0.5) * 0.4;
              particle.baseZ = (Math.random() - 0.5) * 0.4;
              particle.drift = (Math.random() - 0.5) * 0.24;
            }
          }
          const life = particle.life;
          const wobble = 0.03 + life * 0.2;
          steamPositions[i * 3] = particle.baseX + Math.sin(elapsed * particle.freq + particle.phase) * wobble + life * particle.drift;
          steamPositions[i * 3 + 1] = 0.62 + life * 1.5;
          steamPositions[i * 3 + 2] = particle.baseZ + Math.cos(elapsed * particle.freq * 0.72 + particle.phase) * wobble * 0.7;
          steamSizes[i] = 0.09 + life * 0.24;
          const fadeIn = Math.min(1, life / 0.16);
          const fadeOut = Math.max(0, 1 - Math.max(0, life - 0.38) / 0.62);
          steamAlphas[i] = fadeIn * fadeOut * 0.6;
        }
        steamGeometry.attributes.position.needsUpdate = true;
        steamGeometry.attributes.aSize.needsUpdate = true;
        steamGeometry.attributes.aAlpha.needsUpdate = true;
      };
      updateSteam(0, 0);

      /* --------------------------- interaction ------------------------ */
      let frameId = 0;
      let requestFrame = () => {};
      const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      let staticMode = reducedMotionRef.current || motionQuery.matches;
      const syncMotion = (next) => {
        staticMode = Boolean(next) || motionQuery.matches;
        if (staticMode && frameId) {
          cancelAnimationFrame(frameId);
          frameId = 0;
        }
        requestFrame();
      };
      const onMotionChange = (event) => syncMotion(reducedMotionRef.current || event.matches);
      if (motionQuery.addEventListener) motionQuery.addEventListener('change', onMotionChange);
      else motionQuery.addListener(onMotionChange);

      let yaw = INITIAL_YAW;
      let scrollYaw = Number.isFinite(scrollRotationRef.current) ? scrollRotationRef.current : 0;
      let tilt = 0;
      let yawVelocity = 0;
      let tiltVelocity = 0;
      let dragging = false;
      let lastX = 0;
      let lastY = 0;
      let lastInteraction = -Infinity;
      let idleBlend = 0;
      let interactionDirty = false;
      let lastCallback = 0;

      const rotateBy = (amount) => {
        yaw += amount;
        lastInteraction = performance.now();
        interactionDirty = true;
        requestFrame();
      };
      const tiltBy = (amount) => {
        tilt = clamp(tilt + amount, TILT_MIN, TILT_MAX);
        lastInteraction = performance.now();
        interactionDirty = true;
        requestFrame();
      };
      const resetView = () => {
        yaw = INITIAL_YAW;
        tilt = 0;
        yawVelocity = 0;
        tiltVelocity = 0;
        idleBlend = 0;
        lastInteraction = performance.now();
        interactionDirty = true;
        requestFrame();
      };
      apiRef.current = {
        rotateBy,
        tiltBy,
        reset: resetView,
        setReducedMotion: (value) => syncMotion(value),
        setColor: (hex) => { glaze.color.set(hex); requestFrame(); },
        setScrollRotation: (value) => {
          scrollYaw = staticMode || !Number.isFinite(value) ? 0 : value;
          requestFrame();
        },
      };

      const onPointerDown = (event) => {
        dragging = true;
        lastX = event.clientX;
        lastY = event.clientY;
        yawVelocity = 0;
        tiltVelocity = 0;
        lastInteraction = performance.now();
        renderer.domElement.style.cursor = 'grabbing';
        if (renderer.domElement.setPointerCapture) renderer.domElement.setPointerCapture(event.pointerId);
      };
      const onPointerMove = (event) => {
        if (!dragging) return;
        const dx = event.clientX - lastX;
        const dy = event.clientY - lastY;
        lastX = event.clientX;
        lastY = event.clientY;
        rotateBy(dx * 0.008);
        tilt = clamp(tilt + dy * 0.0032, TILT_MIN, TILT_MAX);
        tiltVelocity = dy * 0.0032;
        yawVelocity = dx * 0.008;
      };
      const onPointerUp = (event) => {
        dragging = false;
        lastInteraction = performance.now();
        renderer.domElement.style.cursor = 'grab';
        if (renderer.domElement.releasePointerCapture && renderer.domElement.hasPointerCapture?.(event.pointerId)) {
          renderer.domElement.releasePointerCapture(event.pointerId);
        }
      };
      const onWheel = (event) => {
        tiltBy(event.deltaY * 0.00045);
      };
      const onDoubleClick = () => resetView();

      const canvas = renderer.domElement;
      canvas.addEventListener('pointerdown', onPointerDown);
      canvas.addEventListener('pointermove', onPointerMove);
      canvas.addEventListener('pointerup', onPointerUp);
      canvas.addEventListener('pointercancel', onPointerUp);
      canvas.addEventListener('lostpointercapture', onPointerUp);
      canvas.addEventListener('wheel', onWheel, { passive: true });
      canvas.addEventListener('dblclick', onDoubleClick);

      /* ---------------------------- resize ---------------------------- */
      api.resize = (w, h) => {
        if (w < 2 || h < 2) return;
        camera.aspect = w / h;
        const halfFov = THREE.MathUtils.degToRad(camera.fov) / 2;
        // The handle sweeps to x ~= 1.73 as the mug turns. Frame a half-width
        // of ~2.15 so it stays fully visible at every yaw, not just head-on.
        const distance = Math.max(5.4, 4.3 / (2 * Math.tan(halfFov) * camera.aspect));
        camera.position.set(0, 1.35, distance);
        camera.lookAt(0, 0.12, 0);
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h, false);
        steamMaterial.uniforms.uScale.value = (h * renderer.getPixelRatio()) / (2 * Math.tan(halfFov));
      };
      api.resize(width, height);

      // Redraw the embossed wordmark once webfonts are available.
      if (document.fonts?.ready) {
        document.fonts.ready
          .then(() => {
            if (disposed) return;
            badge.redraw();
            badge.texture.needsUpdate = true;
          })
          .catch(() => {});
      }

      /* ---------------------------- animation ------------------------- */
      const timer = new THREE.Timer();
      timer.connect(document);
      const animate = () => {
        frameId = 0;
        timer.update();
        const delta = staticMode ? 0 : Math.min(timer.getDelta(), 0.05);
        const elapsed = timer.getElapsed();
        const now = performance.now();

        if (!staticMode && !dragging) {
          yaw += yawVelocity;
          tilt = clamp(tilt + tiltVelocity, TILT_MIN, TILT_MAX);
          const damping = Math.pow(0.91, delta * 60);
          yawVelocity *= damping;
          tiltVelocity *= damping;
          if (Math.abs(yawVelocity) < 0.00002) yawVelocity = 0;
          if (Math.abs(tiltVelocity) < 0.00002) tiltVelocity = 0;

          const idle = now - lastInteraction > 1300;
          idleBlend = idle ? Math.min(1, idleBlend + delta * 1.1) : 0;
          yaw += 0.17 * delta * idleBlend;
        } else {
          idleBlend = 0;
        }

        const totalYaw = yaw + scrollYaw;
        mugGroup.rotation.set(tilt, totalYaw, 0);
        mugGroup.position.y = staticMode ? 0 : Math.sin(elapsed * 1.3) * 0.008;
        liquidGroup.rotation.y = totalYaw;
        updateSteam(elapsed, staticMode ? 0 : delta);

        if (interactionDirty && now - lastCallback > 90) {
          onRotateRef.current?.(yaw);
          lastCallback = now;
          interactionDirty = false;
        }

        renderer.render(scene, camera);
        // Static mode draws exactly one frame; user input draws one more.
        if (!staticMode) frameId = requestAnimationFrame(animate);
      };
      requestFrame = () => {
        if (frameId === 0) frameId = requestAnimationFrame(animate);
      };
      requestFrame();

      return () => {
        cancelAnimationFrame(frameId);
        timer.disconnect();
        canvas.removeEventListener('pointerdown', onPointerDown);
        canvas.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('pointerup', onPointerUp);
        canvas.removeEventListener('pointercancel', onPointerUp);
        canvas.removeEventListener('lostpointercapture', onPointerUp);
        canvas.removeEventListener('wheel', onWheel);
        canvas.removeEventListener('dblclick', onDoubleClick);
        if (motionQuery.removeEventListener) motionQuery.removeEventListener('change', onMotionChange);
        else motionQuery.removeListener(onMotionChange);
        if (apiRef.current) apiRef.current = null;
        api.resize = null;

        [
          outerGeo, innerGeo, handleGeo, bandGeo, footGeo, badgeGeo,
          coffeeGeo, shadowGeo, steamGeometry,
        ].forEach((geometry) => geometry.dispose());
        [
          glaze, liner, gold, badgeMaterial, coffeeMaterial, shadowMaterial, steamMaterial,
        ].forEach((material) => material.dispose());
        [
          roughnessMap, badge.texture, coffeeTexture, shadowTexture, steamTexture,
        ].forEach((texture) => texture.dispose());
        envTarget.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
        if (canvas.parentNode === container) container.removeChild(canvas);
      };
    };

    try {
      const rect = container.getBoundingClientRect();
      if (rect.width >= 2 && rect.height >= 2) teardown = init(rect.width, rect.height);
    } catch (error) {
      console.error('ThreeMugViewer: WebGL initialisation failed', error);
      if (!disposed) queueMicrotask(() => { if (!disposed) setWebglFailed(true); });
    }

    // Wait for a real size (e.g. inside a not-yet-laid-out sticky pane).
    const observer = new ResizeObserver((entries) => {
      if (disposed) return;
      const box = entries[0]?.contentRect;
      if (!box) return;
      if (!teardown) {
        if (box.width >= 2 && box.height >= 2) {
          try {
            teardown = init(box.width, box.height);
            setWebglFailed(false);
          } catch (error) {
            console.error('ThreeMugViewer: WebGL initialisation failed', error);
            setWebglFailed(true);
          }
        }
        return;
      }
      api.resize?.(box.width, box.height);
    });
    observer.observe(container);

    return () => {
      disposed = true;
      observer.disconnect();
      if (teardown) teardown();
    };
  }, []);

  const handleKeyDown = (event) => {
    const control = apiRef.current;
    if (!control) return;
    switch (event.key) {
      case 'ArrowLeft': control.rotateBy(-0.16); break;
      case 'ArrowRight': control.rotateBy(0.16); break;
      case 'ArrowUp': control.tiltBy(-0.05); break;
      case 'ArrowDown': control.tiltBy(0.05); break;
      case 'Home':
      case '0': control.reset(); break;
      default: return;
    }
    event.preventDefault();
  };

  return (
    <div
      className={`relative w-full h-full min-h-0 flex items-center justify-center${reducedMotion ? ' mugunion-static' : ''}`}
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={() => setIsHovered(false)}
    >
      <style>{STYLES}</style>

      <div
        ref={containerRef}
        className="mugunion-viewer w-full h-full"
        style={{ position: 'relative' }}
        role="img"
        aria-label="Interactive 3D ceramic travel mug with gold trim. Drag, scroll, or use arrow keys to inspect; press Home to reset."
        tabIndex={0}
        onKeyDown={handleKeyDown}
      />

      {webglFailed && (
        <div
          aria-hidden="true"
          style={{
            width: 170,
            height: 200,
            borderRadius: '38px 38px 44px 44px',
            background: mugColor,
            border: '4px solid #f1cd55',
            boxShadow: 'inset 0 0 0 10px rgba(255,255,255,0.08)',
          }}
        />
      )}

      {/* Brand-approved heat score callout */}
      <div className="mugunion-hud" style={hudStyle}>
        <span
          className="mugunion-telemetry-dot"
          style={{
            width: 7,
            height: 7,
            borderRadius: '50%',
            background: '#FCD800',
            border: '1px solid #00A6CA',
            flexShrink: 0,
          }}
        />
        <span style={{ color: '#E6F6FA' }}>
          Heat Score <strong style={{ color: '#FCD800', fontWeight: 700 }}>98/100</strong>
        </span>
      </div>

      {/* Interaction hint */}
      <div className="mugunion-hint" style={{ ...hintStyle, opacity: isHovered ? 1 : 0.78 }}>
        <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#00A6CA', flexShrink: 0 }} />
        Drag to rotate · scroll to tilt · double-click to reset
      </div>
    </div>
  );
}
