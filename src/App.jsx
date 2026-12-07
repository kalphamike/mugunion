import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Mail } from 'lucide-react';
import ThreeMugViewer from './components/ThreeMugViewer';
import CustomizerPanel from './components/CustomizerPanel';
import { useScrollProgress } from './motion/useScrollProgress';
import './poster.css';

/* MUGUNION, staged as a product-of-the-month poster: cream field, condensed
   Anton headline, Caveat script, orange disc, and a navy cinematic chapter.
   The face mark is drawn here, original in shape, in the reference's spirit. */

/* Contact routes. Email + WhatsApp + website are owner-provided. */
const CONTACT_EMAIL = 'Kalphamike@mail.com';
const WHATSAPP_URL = 'https://wa.me/250781975565?text=Hello%20MUGUNION';
const WEBSITE_URL = 'https://kalinganiremichelange.com/';

const publicAsset = (name) => `${import.meta.env.BASE_URL}assets/${name}`;

const colours = [
  { name: 'Black', hex: '#2A2A2C' },
  { name: 'Blue', hex: '#123C86' },
  { name: 'Fuchsia', hex: '#9C1B5B' },
  { name: 'Gold', hex: '#C7A24A' },
  { name: 'Lime Green', hex: '#8FB720' },
  { name: 'Orange', hex: '#F4781E' },
  { name: 'Purple', hex: '#5F3B8C' },
  { name: 'Red', hex: '#B4232A' },
  { name: 'Rose Gold', hex: '#C98C7B' },
  { name: 'Silver', hex: '#BFC4C8' },
  { name: 'Teal', hex: '#187A7D' },
  { name: 'Cream', hex: '#EDE1CC' },
  { name: 'Forest', hex: '#1F5C49' },
  { name: 'Steel', hex: '#8B949B' },
];

function FaceMark({ light = false }) {
  return (
    <span className={`mark${light ? ' mark--light' : ''}`} aria-hidden="true">
      <svg viewBox="0 0 62 34" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="21" cy="12" r="2.6" fill="currentColor" />
        <circle cx="41" cy="12" r="2.6" fill="currentColor" />
        <path d="M20 23C25 29 37 29 42 23" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M30 3.5L31 6.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      <span className="mark-word">MUGUNION</span>
    </span>
  );
}

function MugFace() {
  return (
    <span className="mug-face" aria-hidden="true">
      <svg viewBox="0 0 46 24" fill="none">
        <circle cx="15" cy="9" r="2.4" fill="currentColor" />
        <circle cx="31" cy="9" r="2.4" fill="currentColor" />
        <path d="M14 18C19 23 27 23 32 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M23 2.5L24 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <span>MUGUNION</span>
    </span>
  );
}

function useRise() {
  useEffect(() => {
    const items = document.querySelectorAll('.rise');
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-in'));
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        }
      }),
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    items.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

export default function App() {
  const [mugColor, setMugColor] = useState('#123C86');
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [motionPaused, setMotionPaused] = useState(false);
  const heroRef = useRef(null);
  const cinemaRef = useRef(null);
  const { progress: heroProgress } = useScrollProgress(heroRef);
  const { progress: cinemaProgress } = useScrollProgress(cinemaRef);

  useRise();
  const openCustomizer = useCallback(() => setCustomizerOpen(true), []);
  const closeCustomizer = useCallback(() => setCustomizerOpen(false), []);

  const turn = motionPaused ? 0 : (heroProgress - 0.5) * 90;
  const shift = motionPaused ? 0 : -(heroProgress - 0.5) * 150;
  const heroMotion = {
    '--tumbler-turn': `${turn}deg`,
    '--tumbler-shift': `${shift}px`,
    '--ellipse-scale': String(motionPaused ? 1 : 1 + (heroProgress - 0.5) * 0.14),
  };
  const cinematicRotation = motionPaused ? 0 : cinemaProgress * (300 * Math.PI) / 180;

  return (
    <div className="poster-page">
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <div className="demo-banner" role="note">
        <strong>Prototype · Demo</strong>
        <span>This is a design prototype, not a real store. No orders are taken and no payments are processed.</span>
      </div>

      {/* ---------------------------------------------------------- HERO */}
      <header className="poster-hero" id="hero" ref={heroRef} style={heroMotion}>
        <div className="poster-wrap hero-grid">
          <div className="rise">
            <a href="#hero" aria-label="MUGUNION home"><FaceMark /></a>
            <p className="kicker-dash">— March —</p>
            <h1 className="poster-title">
              <span className="line">Product</span>
              <span className="script">of the</span>
              <span className="line">Month</span>
            </h1>
            <p className="product-line">400 ml / 14 oz. Hand-thrown ceramic travel mug with lid.</p>
            <p className="price-row">
              <span className="price-old">Regular price $6.26</span>
              <span className="price-new">100 pcs or more $2.99</span>
            </p>
            <p className="code-line">Use code: PROMARCH · Expires 03/31/26</p>
            <button type="button" className="btn-hot" onClick={openCustomizer}>
              Explore the offer · $2.99 <ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>

          <div className="hero-art rise" aria-hidden="true">
            <i className="ellipse" />
            <i className="orbit orbit--one" />
            <i className="orbit orbit--two" />
            <div className="tumbler">
              <span className="tumbler-mark">
                <svg viewBox="0 0 38 20" fill="none">
                  <circle cx="13" cy="7" r="1.8" fill="currentColor" />
                  <circle cx="25" cy="7" r="1.8" fill="currentColor" />
                  <path d="M12 15C16 18 22 18 26 15" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                </svg>
                <span>MUGUNION</span>
              </span>
            </div>
          </div>
        </div>
      </header>

      <main id="main-content">
      {/* ------------------------------------------------------- FEATURES */}
      <section className="poster-white" id="features">
        <div className="poster-wrap features-grid">
          <h2 className="section-label rise">Features</h2>
          <div className="rise">
            <div className="diagram">
              <div className="tumbler tumbler--blue" aria-hidden="true" />
              <div className="tumbler tumbler--wine" aria-hidden="true" />

              <p className="callout callout--left callout--a">Sealed double wall</p>
              <p className="callout callout--left callout--b">Hand-thrown ceramic</p>
              <p className="callout callout--left callout--c">Fired in a kiln</p>
              <p className="callout callout--left callout--d">14 oz · 400 ml</p>
              <p className="callout callout--right callout--e">Clear plastic lid with drinking hole</p>
              <p className="callout callout--right callout--f">Coloured body glaze</p>
            </div>
            <ul className="callout-list">
              <li>Sealed double wall</li>
              <li>Hand-thrown ceramic</li>
              <li>Fired in a kiln</li>
              <li>14 oz · 400 ml</li>
              <li>Clear plastic lid with drinking hole</li>
              <li>Coloured body glaze</li>
            </ul>
            <p className="dimension">Product dimensions: 3″ W × 4.75″ H × 2.25″ D</p>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ CUSTOM PRINTING */}
      <section className="print-section" id="printing">
        <i className="print-grid" aria-hidden="true" />
        <i className="print-ring print-ring--one" aria-hidden="true" />
        <i className="print-ring print-ring--two" aria-hidden="true" />
        <i className="print-ring print-ring--three" aria-hidden="true" />
        <div className="poster-wrap print-inner">
          <div className="rise">
            <h2 className="print-title">Mug printing</h2>
            <span className="print-pill">Custom design</span>
            <p className="print-copy">
              Face marks, words and custom designs, in small batches. Ask about
              artwork, wording, placement, quantity and proof; printing method,
              minimum and price are confirmed before any real order.
            </p>
            <button type="button" className="btn-hot" onClick={openCustomizer}>
              Request a custom printing quote <ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>
          <div className="print-stage rise" aria-hidden="true">
            <div className="ceramic-mug ceramic-mug--one"><MugFace /></div>
            <div className="ceramic-mug ceramic-mug--two"><MugFace /></div>
          </div>
        </div>
      </section>

      {/* --------------------------------------------- COLOURED INTERIORS */}
      <section className="poster-white" id="interior">
        <div className="poster-wrap interior-grid">
          <div className="rise">
            <p className="interior-label">Finish in colour.</p>
            <h2 className="section-label">Made to be seen</h2>
            <p className="product-line">
              A clean shape that prints beautifully, in 14 colours, with
              detail down to the base. Choose your finish and make it yours.
            </p>
          </div>
          <div className="interior-stage rise" aria-hidden="true">
            <div className="ceramic-mug ceramic-mug--navy interior-a"><MugFace /></div>
            <div className="ceramic-mug interior-b"><MugFace /></div>
            <div className="ceramic-mug ceramic-mug--navy interior-c"><MugFace /></div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ AVAILABLE COLOURS */}
      <section className="poster-pale" id="colors">
        <div className="poster-wrap colors-grid">
          <div className="swatch-rows rise" role="group" aria-label="Available finishes">
            {colours.map((colour) => (
              <button
                key={colour.name}
                type="button"
                className="color-item"
                aria-pressed={mugColor === colour.hex}
                onClick={() => setMugColor(colour.hex)}
              >
                <span className="mini-tumbler" style={{ '--finish': colour.hex }} />
                <span className="color-name">{colour.name}</span>
              </button>
            ))}
          </div>
          <h2 className="colors-title rise">Available colors</h2>
        </div>
      </section>

      {/* --------------------------------------- CINEMATIC 3D SCROLL CHAPTER */}
      <section className="poster-navy cinema" id="cinema" ref={cinemaRef}>
        <div className="cinema-sticky">
          <h2 className="cinema-top">Match your finish</h2>
          <span className="cinema-spec cinema-spec--a" style={{ '--spec-shift': `${-cinemaProgress * 60}px` }}>
            Sealed<small>double wall</small>
          </span>
          <span className="cinema-spec cinema-spec--b" style={{ '--spec-shift': `${cinemaProgress * 80}px` }}>
            14<small>Finishes</small>
          </span>
          <span className="cinema-spec cinema-spec--c" style={{ '--spec-shift': `${-cinemaProgress * 40}px` }}>
            400<small>ml</small>
          </span>
          <div className="cinema-viewer">
            <ThreeMugViewer mugColor={mugColor} scrollRotation={cinematicRotation} reducedMotion={motionPaused} />
          </div>
          <div className="cinema-bottom">
            <span className="cinema-swatch-label">Pick a finish · watch the mug change</span>
            <button type="button" className="motion-toggle" aria-pressed={motionPaused} onClick={() => setMotionPaused((v) => !v)}>
              {motionPaused ? 'Play motion' : 'Pause motion'}
            </button>
            <div className="cinema-swatches" role="group" aria-label="Choose a mug finish">
              {colours.map((colour) => (
                <button
                  key={colour.name}
                  type="button"
                  className="cinema-swatch"
                  aria-label={colour.name}
                  aria-pressed={mugColor === colour.hex}
                  onClick={() => setMugColor(colour.hex)}
                  style={{ backgroundColor: colour.hex }}
                />
              ))}
            </div>
            <FaceMark light />
          </div>
        </div>
      </section>

      {/* ------------------------------------------------- LIFESTYLE STRIP */}
      <section className="poster-white" id="life">
        <div className="poster-wrap">
          <div className="life-grid rise">
            <img src={publicAsset('hero-mug.jpg')} width="1536" height="2048" alt="Handmade ceramic mug on a studio surface" loading="lazy" />
            <img src={publicAsset('morning-table.jpg')} width="1300" height="867" alt="Coffee on a sunlit wooden table" loading="lazy" />
            <img src={publicAsset('footer-mug.jpg')} width="1500" height="1125" alt="A row of handcrafted ceramic cups" loading="lazy" />
          </div>
          <p className="notes">
            PROTOTYPE NOTES: All printing, shipping, reservation, price and order details shown are illustrative. Final printing method, artwork, proof, minimum, setup, shipping and price would be confirmed separately. No orders or payments are taken on this page.
          </p>
        </div>
      </section>

      {/* ----------------------------------------------- WORKSHOP STRIP */}
      <section className="poster-white" id="workshop">
        <div className="poster-wrap">
          <h2 className="section-label rise">From the workshop</h2>
          <div className="life-grid rise" style={{ marginTop: 24 }}>
            <img src={publicAsset('clay-hands.jpg')} width="1400" height="2101" alt="Hands shaping raw clay on a wheel" loading="lazy" />
            <img src={publicAsset('kiln.jpg')} width="1500" height="1000" alt="Pottery lined up for firing in a kiln" loading="lazy" />
            <img src={publicAsset('atelier.jpg')} width="1500" height="1000" alt="Raw clay vessels sequenced for baking" loading="lazy" />
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------ CLOSING */}
      <section className="poster-pale" id="reserve">
        <div className="poster-wrap closing">
          <div className="rise">
            <p className="kicker-dash">— Made for your morning —</p>
            <h2 className="big-mark">Reserve yours.</h2>
            <p className="product-line">
              Pick a finish, add an engraving and draft your request. This
              prototype only prepares a message; no order, hold, kiln date or
              shipping is created. No payment is taken here.
            </p>
            <button type="button" className="btn-hot" onClick={openCustomizer}>
              Reserve the travel mug <ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>
          <div className="rise">
            <p className="section-label">Illustrative heat score</p>
            <p className="product-line">
              Illustrative 98/100 Heat Score in this prototype.
            </p>
            <div className="contact-buttons">
              <a className="btn-ghost" href={`mailto:${CONTACT_EMAIL}?subject=Travel%20mug%20reservation`}>
                <Mail size={17} aria-hidden="true" /> Email us
              </a>
              <a className="btn-ghost" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
                Message us on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------- ABOUT THIS PROTOTYPE */}
      <section className="demo-section" id="about-demo">
        <div className="poster-wrap demo-grid">
          <div>
            <h2 className="section-label">About this prototype</h2>
            <p className="demo-copy">
              <strong>This is a testing project and a design prototype, not the real MUGUNION website.</strong>{' '}
              It exists to show the branding, the visual direction and the idea
              behind a cup website maker: a bold poster-style product story with
              a live 3D viewer, colour matching and a clear path to a custom order.
              Everything here is illustrative. Prices, offers, Heat Scores and
              reservation requests are sample content; no orders are taken, no
              payment is collected, and no mug is shipped from this page.
            </p>
            <p className="demo-copy">
              Product visuals are original CSS/SVG drawings or credited documentary
              photography. MUGUNION is a concept brand created for this demonstration.
            </p>
          </div>
          <div className="demo-mark" aria-hidden="true">
            <FaceMark light />
          </div>
        </div>
      </section>

      </main>

      <footer className="poster-wrap foot">
        <div className="footer-top">
          <span>© 2026 KIAM</span>
          <nav aria-label="Footer">
            <a href="#hero">Back to top</a>
            <a href="#features">Features</a>
            <a href="#colors">Colors</a>
            <a href="#about-demo">About this demo</a>
            <a href={WEBSITE_URL}>The website</a>
            <a href={`mailto:${CONTACT_EMAIL}`}>Contact</a>
          </nav>
        </div>
        <p className="footer-maker">
          Website made by KIAM. For more information, visit{' '}
          <a href="https://kalinganiremichelange.com/" target="_blank" rel="noopener noreferrer">
            kalinganiremichelange.com
          </a>.
        </p>
        <ul className="credits">
          <li>
            <a href="https://wordpress.org/photos/photo/72668c9036/">A handmade ceramic coffee mug</a> by Alina Kakshapati — CC0; source WordPress Photo Directory; <a href="https://creativecommons.org/publicdomain/zero/1.0/">licence</a>; no changes made.
          </li>
          <li>
            <a href="https://commons.wikimedia.org/wiki/File:Earthen_Potter_Hands.jpg">Earthen Potter Hands</a> by Earthen Potter — CC BY-SA 4.0; source Wikimedia Commons; <a href="https://creativecommons.org/licenses/by-sa/4.0/">licence</a>; no changes made; no endorsement implied.
          </li>
          <li>
            <a href="https://commons.wikimedia.org/w/index.php?curid=87451773">Raw clay vessels and flower pots are sequenced for baking</a> by Mayurimdas — CC BY-SA 4.0; source Wikimedia Commons; <a href="https://creativecommons.org/licenses/by-sa/4.0/">licence</a>; no changes made; no endorsement implied.
          </li>
          <li>
            <a href="https://commons.wikimedia.org/wiki/File:Pots_assembled_for_firing_in_a_kiln.jpg">Pots assembled for firing in a kiln</a> by VKeem — CC BY-SA 4.0; source Wikimedia Commons; <a href="https://creativecommons.org/licenses/by-sa/4.0/">licence</a>; no changes made; no endorsement implied.
          </li>
          <li>
            <a href="https://wordpress.org/photos/photo/6006a36cab/">A row of handcrafted ceramic cups</a> by Bigul Malayi — CC0; source WordPress Photo Directory; <a href="https://creativecommons.org/publicdomain/zero/1.0/">licence</a>; no changes made.
          </li>
          <li>
            <a href="https://www.rawpixel.com/image/3283072/free-photo-image-coffee-cup-beer">Cup black coffee wooden table</a>, creator not recorded — CC0; source rawpixel; <a href="https://creativecommons.org/publicdomain/zero/1.0/">licence</a>; no changes made.
          </li>
        </ul>
        <p className="credits-note">
          Documentary images of other makers' work, not MUGUNION product photography. Product visuals on this page are original CSS and SVG drawings, an original Three.js procedural viewer, and credited documentary photography. Page display may crop; served image files are unmodified.
        </p>
      </footer>

      {customizerOpen && (
        <CustomizerPanel
          color={mugColor}
          finishes={colours}
          contactEmail={CONTACT_EMAIL}
          onColorChange={setMugColor}
          onClose={closeCustomizer}
        />
      )}
    </div>
  );
}
