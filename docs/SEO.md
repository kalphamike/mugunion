# SEO & Metadata Note — MUGUNION Static Landing Page

**Scope:** `index.html` and `src/App.jsx`, with supporting detail from `src/components/ThreeMugViewer.jsx`. Status: design prototype with sample prices, offers and Heat Score; no orders or payments. This is a single static React page (Vite build in `dist/`).

**Evidence limits:** no Search Console / CrUX data, no field Core Web Vitals, no ranking or keyword data were available. Everything below is a static code inspection. Items labelled **not implemented** were not found in the inspected source or `public/`.

---

## 1. Current `<head>` metadata

| Item | Value / status |
|---|---|
| `<html lang>` | `en` ✅ |
| Charset / viewport | `UTF-8`; `width=device-width, initial-scale=1.0` ✅ |
| `<title>` | `MUGUNION \| Hand-Thrown Ceramic Travel Mug` ✅ |
| Meta description | `Design prototype: a hand-thrown ceramic travel mug in 14 finishes, 400 ml, custom printing; illustrative 98/100 Heat Score. No orders or payments.` (~150 chars) ✅ present |
| Theme colour / icon | `#f4781e`; `/favicon.svg` ✅ |
| Canonical URL | **not implemented** |
| Robots meta / indexing directive | **not implemented** (default indexable; note the prototype disclaimer in body copy) |
| Open Graph / Twitter Card tags | **not implemented** (see §3) |
| JSON-LD / structured data | **not implemented** (no Product, Organization, BreadcrumbList, FAQ) |
| `robots.txt`, `sitemap.xml`, web manifest, OG image | **not implemented** in `public/` or `dist/` |
| Font loading | Google Fonts stylesheet (Anton, Caveat, Inter) with `preconnect` to `fonts.googleapis.com` / `fonts.gstatic.com` and `&display=swap` ✅; stylesheet is render-blocking. The only other typeface request is none — page typography and in-viewer HUD both use the loaded families. |

**Content consistency flags:** visible copy says "hand-thrown ceramic", "ceramic travel mug" and "400 ml / 14 oz"; `index.html` `<noscript>` says ceramic travel mug; align claims at launch. Contact address `Kalphamike@mail.com` is a placeholder shared by `App.jsx`, `CustomizerPanel.jsx` (`CONTACT_EMAIL`) and `<noscript>`. No `®`. The cinema section claims "14 finishes" matching the colour controls. Sample prices, promo code, expiry and Heat Score are illustrative.

---

## 2. Heading structure

- **H1 (1 in the rendered app):** `Product of the Month` — hero (`<header class="poster-hero">`), split across three spans (`Product` / `of the` / `Month`). A separate H1, `Product of the Month`, exists inside the `<noscript>` fallback (`index.html`), shown only when JavaScript is disabled so it never coexists with the rendered H1.
- **H2 (7):** `Features` (#features), `Mug printing` (#printing), `Made to be seen` (#interior), `Available colors` (#colors), `From the workshop` (#workshop), `Reserve yours.` (#reserve), `About this prototype` (#about-demo). 
- **Sections without a heading:** #life (lifestyle strip), #cinema (3D chapter). Remaining section labels (`Heat you can verify`, `Handles and interiors, in colour.`, `14 finishes`, `Made for your morning`, `Prototype · Demo`) are `<p>`/`<span>`, not headings.
- **Ordering note:** in #colors, the swatch `role="group"` precedes the `Available colors` H2 in DOM order; move the heading first for a cleaner outline.
- H3–H6: none. No duplicate primary keyword was found across headings; no cannibalisation risk exists with a single-page site, but re-audit if product pages are added.

---

## 3. Social / sharing gaps (all **not implemented**)

- No `og:title`, `og:description`, `og:image`, `og:url`, `og:type` or `og:site_name`.
- No `twitter:card`, `twitter:title`, `twitter:description` or `twitter:image`.
- No share image asset; social previews would fall back to scraped title/description with no image.
- No canonical URL, so shared/indexed variants cannot be consolidated.
- No `Organization` / `Product` structured data despite product price, specifications and a proprietary Heat Score being present in copy.

---

## 4. Image alt text and media practices

Six documentary `<img>` elements (#life and #workshop) have descriptive `alt` text, explicit `width`/`height` (CLS protection) and `loading="lazy"`:
- `hero-mug.jpg` (1536×2048) — "Handmade ceramic mug on a studio surface"
- `morning-table.jpg` (1300×867) — "Coffee on a sunlit wooden table"
- `footer-mug.jpg` (1500×1125) — "A row of handcrafted ceramic cups"
- `clay-hands.jpg` (1400×2101) — "Hands shaping raw clay on a wheel"
- `kiln.jpg` (1500×1000) — "Pottery lined up for firing in a kiln"
- `atelier.jpg` (1500×1000) — "Raw clay vessels sequenced for baking"

Decorative CSS/SVG artwork is correctly hidden with `aria-hidden="true"` rather than given redundant alt text. Source attribution with licence links is present in the footer credits block (a useful trust signal).

**Gaps:** all images are JPEG with no `srcset`/`sizes`, no WebP/AVIF variant and no `fetchpriority`; there is no OG image. Image files are documentary photography of other makers' work, explicitly disclosed on the page, not MUGUNION product photography.

---

## 5. Semantic landmarks and accessibility hooks

- `<header class="poster-hero">` provides the banner landmark; `<footer>` plus `<nav aria-label="Footer">` provide contentinfo and navigation.
- **No `<main>` element** — all `<section>` blocks sit directly inside `div.poster-page`. Add one around the primary content.
- No section uses `aria-labelledby` to associate it with its heading; the eight sections are otherwise semantically ordinary.
- Demo notice uses `role="note"` ✅. Colour controls use `role="group"` with `aria-label` and `aria-pressed` toggle state ✅.
- Three.js viewer container uses `role="img"`, a descriptive `aria-label`, `tabIndex={0}` and arrow-key/Home controls ✅; `prefers-reduced-motion` is honoured via `matchMedia` plus a `reducedMotion` prop (single static frame) ✅. A non-WebGL CSS fallback exists on init failure ✅.
- Inline icons (`lucide-react`) are marked `aria-hidden="true"` ✅.

---

## 6. Core Web Vitals considerations — Three.js viewer

No measurements exist yet; the following are code-level risks and mitigations to validate in the field.

- **LCP / load:** the hero's text depends on a render-blocking Google Fonts stylesheet; `&display=swap` limits FOIT but font swap can still shift the LCP candidate. The viewer module imports the full `three` package plus `RoomEnvironment`, builds lathe/tube geometry, PMREM environment, several canvas textures and shadow maps, and initialises immediately on mount — even though the viewer sits below the fold. This competes with hero paint.
- **INP:** the viewer's `useEffect` depends on `mugColor`, so every colour-swatch click tears down the entire scene (geometry, materials, textures, PMREM, renderer, `forceContextLoss`) and rebuilds it. That is a large synchronous main-thread cost on interaction; update the glaze material colour in place instead.
- **Long tasks / battery:** an infinite `requestAnimationFrame` loop with idle yaw, steam particle updates and shadow rendering runs continuously when motion is allowed, with no pause when the section is offscreen or the tab is hidden. Pause via `IntersectionObserver` / `visibilitychange`. Static mode and `prefers-reduced-motion` already stop the loop ✅.
- **CLS:** all six photos declare intrinsic dimensions ✅; the viewer container has `min-h-[420px]` and uses a `ResizeObserver` with pixel-ratio capped at 2 ✅. The no-WebGL fallback is fixed-size, so no shift is expected there.
- **Network:** no texture/image network requests for the 3D scene (procedural maps only) ✅; fonts are the main external dependency.
- Targets to verify at launch: LCP < 2.5 s, INP < 200 ms, CLS < 0.1 on mobile and desktop.

---

## 7. Prioritised improvement checklist for launch

**P0 — before indexing / launch**
1. [ ] **Not implemented** — Add canonical URL, `robots.txt` and `sitemap.xml`; decide index/noindex given the prototype banner explicitly says it is not a real store.
2. [ ] **Not implemented** — Add `og:*` and `twitter:*` tags plus a dedicated share image (1200×630).
3. [ ] **Not implemented** — Wrap primary content in `<main>`; add `aria-labelledby` to sections and place the #colors heading before its control group.
4. [ ] Fix remaining content mismatches and verify placeholder contacts before launch; factual accuracy is an E-E-A-T signal.
5. [ ] Replace sample prices, promo code, expiry, Heat Score and reservation copy with real, verifiable content before any Product structured data is added.

**P1 — performance, validate with field data**
6. [ ] **Not implemented** — Defer Three.js initialisation with `IntersectionObserver` and code-split/lazy-load the viewer module so it does not block hero LCP.
7. [ ] **Not implemented** — Pause the render loop when offscreen or tab hidden; keep the existing reduced-motion static path.
8. [ ] **Not implemented** — Replace full scene rebuild on colour change with an in-place material colour update to protect INP.
9. [ ] **Not implemented** — Self-host the display fonts (or wire up the existing `public/fonts` files with `@font-face`) and preload the critical face; convert photos to WebP/AVIF with `srcset`/`sizes`.
10. [ ] **Not implemented** — Measure LCP/INP/CLS in Search Console / lab tooling and publish results; no measurements exist today.

**P2 — structured data and authority (post-launch)**
11. [ ] **Not implemented** — Add `Organization`, `Product` (with real price/availability), `BreadcrumbList` and `FAQPage` JSON-LD once the facts are final; validate with the Rich Results Test.
12. [ ] **Not implemented** — Build out real product/collections pages with distinct H1s and one primary keyword each; run a page+query cannibalisation audit using Search Console before assigning new titles, then keep a single owner per query.
13. [ ] Preserve the photography credit block and add author/editorial policy and review details as the site moves from prototype to production.

