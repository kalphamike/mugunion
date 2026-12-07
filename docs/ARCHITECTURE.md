# MUGUNION — Runtime Architecture

A client-side-only landing page: no server, database, router or payment layer. All product copy, prices, scores and reservation requests are sample content in this design prototype.

## Runtime overview

```
index.html
  └── src/main.jsx          React root (StrictMode)
        └── src/App.jsx     page composition and shared UI state
              ├── poster sections (CSS/SVG artwork, credited photographs)
              ├── ThreeMugViewer    Three.js canvas in the cinematic chapter
              └── CustomizerPanel   conditional dialog for the reservation handoff
```

Vite serves the source in development and builds a static bundle into `dist/`. The Tailwind plugin generates utility CSS alongside the plain CSS. Files in `public/` are copied verbatim to `dist/`. No server-side rendering; a static no-JavaScript fallback exists in `index.html`.

## Component responsibilities

| File | Responsibility |
| --- | --- |
| `index.html` | Document shell, metadata, font loading, no-JavaScript fallback |
| `src/main.jsx` | React entry point |
| `src/App.jsx` | All sections, shared colour state (`mugColor`), customizer state, scroll-derived hero variables, cinema rotation |
| `src/components/ThreeMugViewer.jsx` | Three.js scene: lathe-built vessel, glaze/liner, gold trim, liquid, steam, pointer/keyboard/wheel controls, scroll turn, resize, teardown |
| `src/components/CustomizerPanel.jsx` | Modal dialog: finish, engraving, email validation, `mailto:` handoff, Escape/focus trap/scroll lock, focus restoration |
| `src/motion/useScrollProgress.js` | rAF-throttled passive scroll/resize readout returning `progress` (0–1) |
| `src/index.css` | Tailwind import, base reset, shared tokens, reduced-motion |
| `src/poster.css` | Poster design system and scroll-driven motion styles |

## Data flow

### Colour state → 3D viewer

1. `App.jsx` initialises `mugColor`; every swatch (palette, cinema, customizer) calls `setMugColor(hex)`.
2. `mugColor` is passed to `ThreeMugViewer` as `mugColor`, and to `CustomizerPanel` as `color`.
3. In the viewer, an effect keyed on `mugColor` sets `glaze.color`. The WebGL scene itself is built once on mount.
4. The single `finishes` list in `App.jsx` drives the swatches, the customizer panel, and the finish name in the email body.

### Scroll progress → rotation

1. `useScrollProgress(ref)` attaches passive `scroll`/`resize` listeners, rAF-throttled; `progress = clamp((viewportHeight - rect.top) / (viewportHeight + rect.height), 0, 1)`.
2. **Hero:** `App.jsx` writes `--tumbler-turn`, `--tumbler-shift`, `--ellipse-scale` as inline CSS variables; `poster.css` applies them.
3. **Cinema:** progress × 300° → `scrollRotation`, passed to `ThreeMugViewer`. The viewer keeps `scrollYaw` added to user `yaw`; `totalYaw = yaw + scrollYaw`, applied to the vessel and liquid groups.
4. Drag and keyboard change `yaw`/`tilt`; idle spin runs only when motion is permitted. `Home`/`0` or double-click resets. Keyboard: arrows, `ArrowUp`/`ArrowDown`.

### Reservation handoff

Any reserve action opens `CustomizerPanel`. It validates email, builds a subject and body from finish/engraving/email, and navigates to a prefilled `mailto:`. The recipient address is `CONTACT_EMAIL` in `App.jsx`. No form data is sent anywhere by the page itself. A real email inbox, and optionally a WhatsApp link, must be connected before launch.

## Reduced motion

`prefers-reduced-motion` stops scroll-driven motion, idle spin, bobbing and steam; CSS motion is neutralised; content always remains visible. The viewer still renders a static frame and can render one frame per input.

## Where to extend

- **Add a finish:** add `{ name, hex }` to `colours` in `App.jsx`.
- **Add a section:** markup in `App.jsx`, styling in `poster.css`, scroll effects with `useScrollProgress`.
- **Add 3D behaviour:** inside `init()` in `ThreeMugViewer.jsx`; dispose added geometry/materials/textures in teardown. Exposed controls: `rotateBy`, `tiltBy`, `reset`, `setReducedMotion`, `setScrollRotation`, `setColor`, `resize`, `setScrollRotation`.
- **Make ordering real:** replace `mailto:` in `CustomizerPanel.jsx`, and remove the prototype banner/disclaimer and sample content.
- **Change photography:** add files to `public/assets/`, records to `public/assets/credits.json`, credit lines in the page.
