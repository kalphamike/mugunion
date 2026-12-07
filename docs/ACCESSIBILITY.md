# Accessibility Audit — MUGUNION responsive landing page

## Audit overview

| Field | Value |
|---|---|
| Scope | `src/App.jsx`, `src/poster.css`, `src/index.css`, `src/components/ThreeMugViewer.jsx`, `src/components/CustomizerPanel.jsx`, `index.html`; live page at `http://localhost:5173/` |
| Standard | WCAG 2.2 Level AA (practical conformance review) |
| Date | 2026-12-07 |
| Method | Manual keyboard walkthrough, DOM/ARIA inspection, computed-style and contrast calculation, screenshots at 390 px / 768 px / 320 px, reduced-motion emulation, axe-core 4.10.3 scan |
| axe tags | `wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa, best-practice` |
| Result | axe: **5 violation types** on the page (one is a third-party browser-extension overlay, not page code); 40–44 rules passed; 10–11 `color-contrast` incompletes |

### Honesty notes on testing

- No real NVDA / JAWS / VoiceOver session, no voice-control test, no forced-colors test and no literal 200% zoom session were available. Screen-reader behaviour was inferred from the browser's accessibility snapshot, which is a proxy, not a substitute. Those combinations remain **NOT TESTED**.
- A 320 px viewport was used as a practical proxy for ~400% zoom at 1280 px.
- axe reported one `nested-interactive` violation inside a third-party browser-extension overlay. It is **not** in the page source and is excluded from the findings below.
- The source files were edited concurrently during this audit. `CustomizerPanel.jsx` now requires a `finishes` prop and adds focus restoration plus scroll locking, while `App.jsx` still passes the old prop set. At the end of the session, opening the customizer crashed the live React tree (`TypeError ... reading 'find'`). Dialog findings below describe the build that was actually exercised earlier in the session; the final integration must be re-tested.

## Verdict

**DOES NOT CONFORM** with WCAG 2.2 AA. The page has strong semantics, keyboard support and reduced-motion handling, but there are confirmed failures of 1.4.3 Contrast (Minimum), 1.4.1 Use of Color, and a borderline failure of 1.4.11 Non-text Contrast, plus state/pattern problems in the customizer and a focus-order failure in the audited build. Assistive-technology compatibility is **NOT VERIFIED**.

---

## Summary

| Severity | Count | Issues |
|---|---:|---|
| Serious | 5 | CTA contrast, cinema HUD contrast, method links by colour alone, callout/art overlap at 390 px, dialog focus return (audited build) |
| Moderate | 4 | Focus-ring contrast, missing main landmark, incomplete radio-group state, background scroll behind dialog |
| Minor | 3 | Form error not tied to field, tiny inline `` links, small body text in a few regions |

---

## What is working well — preserve these

- `index.html` sets `lang="en"`, a descriptive `<title>`, and a viewport meta that does **not** disable zoom. A `<noscript>` fallback and a prominent prototype banner are present.
- Heading structure is one `h1` followed by `h2` sections with no skipped levels (axe `heading-order`, `page-has-heading-one`: pass).
- All six photographs have meaningful `alt` text; decorative CSS art, SVG face marks and Lucide icons are correctly `aria-hidden="true"` (axe `image-alt`, `aria-hidden-focus`: pass).
- A global `:where(a, button, [tabindex]):focus-visible` rule (`poster.css:170–173`) gives links, buttons and the 3D viewer a visible 3px outline. It was observed live on the logo link, CTA buttons and viewer, with a separate 2px cyan ring on the viewer.
- The 3D viewer is genuinely keyboard operable: `role="img"`, descriptive `aria-label`, `tabindex="0"`, and `ArrowLeft/ArrowRight/ArrowUp/ArrowDown/Home/0` handlers that call `preventDefault()` (verified live).
- The dialog in the audited build had correct `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, moved focus to the close button on open, trapped `Tab` and `Shift+Tab` in both directions, and closed on `Escape`.
- Finish controls use `aria-pressed` with a visible selected state, and both swatch groups have an `aria-label` (axe `aria-*` rules: pass).
- Reduced motion is handled thoroughly: `.rise` content is visible and untransformed, scroll-linked transforms are neutralised, the HUD dot animation is `none`, and `scroll-behavior` becomes `auto` under `prefers-reduced-motion: reduce` (verified live). The viewer also switches to a static frame via `matchMedia`.
- Reflow is clean: no horizontal document scrolling at 390 px, 768 px or a 320 px proxy for 400% zoom. CTA buttons measure about 240 × 55 px. axe `target-size`, `meta-viewport`, `bypass`, `label`, `button-name` and `link-name` all pass.

---

## Issues found

### 1. CTA button labels fail minimum contrast
- **WCAG:** 1.4.3 Contrast (Minimum) — AA
- **Severity:** Serious
- **Location:** `poster.css:131–146` (`.btn-hot`); used in `App.jsx` for "Shop the offer", "Start a custom order", "Reserve the tumbler"
- **Evidence:** Computed style on all three buttons: `color: rgb(255,255,255)` on `background: rgb(244,120,30)`, 15 px / weight 800. Contrast = **2.78:1**; 4.5:1 required. axe flagged the two visible buttons; the third has identical CSS.
- **User impact:** Low-vision users, including people in bright sunlight, cannot reliably read the three primary actions.
- **Fix:** Keep the brand orange and use dark ink text (`#161615` on `#f4781e` = **6.51:1**), or darken the button background and keep white text (e.g. `#B8520A` = **4.94:1**, `#B34E08` = **5.24:1**). Re-check the `:hover` colour too.
- **Verification:** Measure computed foreground/background on all three buttons and the hover state; axe `color-contrast` must report zero nodes.

### 2. Cinema HUD text and methodology link fail contrast
- **WCAG:** 1.4.3 Contrast (Minimum) — AA
- **Severity:** Serious
- **Location:** `poster.css:470–479` overrides the HUD to `background: var(--orange) !important`; `ThreeMugViewer.jsx:273–297, 934–959` defines the foreground colours
- **Evidence:** Live computed values inside the cinema section: HUD span `#E6F6FA` on `#f4781e` = **2.5:1** (13 px); strong value `#FCD800` on `#f4781e` = **1.98:1** (13 px); methodology link `#00A6CA` on `#f4781e` = **1.03:1** — effectively invisible. axe flagged the span and the strong value; the tiny cyan link was missed by automation but is confirmed by calculation and visible in the 390 px cinema screenshot.
- **User impact:** The heat-score readout and its "see the test" link are unreadable for low-vision users in the dark cinematic chapter.
- **Fix:** Do not recolour the HUD background in the cinema section — the component's navy `#003750` background with `#E6F6FA` text and `#FCD800` accents gives 9–12:1. If orange must remain, set all HUD text to `#161615` and underline the link in the same dark colour.
- **Verification:** Sample the rendered HUD span, strong value and superscript link; all normal-size text ≥ 4.5:1.

### 3. Method and credits links rely on colour alone
- **WCAG:** 1.4.1 Use of Color — A
- **Severity:** Serious
- **Location:** `poster.css:639` (`.method a { color: var(--ink); }`) with Tailwind preflight removing default underline; `App.jsx` method/credits paragraphs
- **Evidence:** axe `link-in-text-block` flagged **7 nodes** (the `` marker and all six credit links). Link colour `#161615` against surrounding text `#42423f` is **1.79:1**, and there is no underline or other non-colour cue.
- **User impact:** Colour-blind and low-vision users cannot tell that these are links; screen-magnifier users lose the affordance entirely.
- **Fix:** Add `text-decoration: underline; text-underline-offset: 3px;` to `.method a` (and check the `98/100` link in `.product-line`). A distinct colour with ≥3:1 against the surrounding text is an alternative, but underline is the robust fix.
- **Verification:** Re-run axe with `wcag2a`; `link-in-text-block` must have zero violations, and links must be identifiable in greyscale.

### 4. Callout text overlaps dark product artwork at 390 px
- **WCAG:** 1.4.3 Contrast (Minimum) — AA
- **Severity:** Serious
- **Location:** `poster.css:836–853`, specifically `.callout { max-width:110px }` and `.callout--left { padding-right:30px }` / `.callout--right { padding-left:30px }` at ≤640 px; `App.jsx` feature callouts
- **Evidence:** At 390 px, "BPA free" (text `rgb(25,25,25)`, box x18–106, y1459–1477) overlaps the blue tumbler (x54–238, y1411–1626); "Clear plastic lid with drinking hole" (x262–372) overlaps the wine tumbler (x148–327). Dark text on `#071f5c`/`#3d0b18` is roughly **1.1:1**. The overlap is visible in the captured 390 px screenshot. At 768 px the layout keeps the callouts in clear gutters, so this is narrow-screen specific.
- **User impact:** Two feature descriptions become unreadable on mobile.
- **Fix:** At ≤640 px, either move the callouts into normal flow below the diagram, give each an opaque light background chip with padding, or position them outside the tumbler bounds. Do not rely on the thin orange leader line as a background.
- **Verification:** Screenshot at 390 px and 320 px; sample pixels behind every callout and require ≥4.5:1.

### 5. Focus indicator is below the non-text contrast minimum on light backgrounds
- **WCAG:** 1.4.11 Non-text Contrast — AA
- **Severity:** Moderate
- **Location:** `poster.css:170–173`
- **Evidence:** `outline: 3px solid #f4781e` with `outline-offset: 4px`. Orange on cream `#fbf4ec` = **2.55:1**, on white = **2.78:1**; 3:1 is required for focus indicators. On navy the same orange reaches 6.48:1, so a single colour cannot serve every section.
- **User impact:** Keyboard users may lose track of focus on the cream hero and white sections, despite the ring being present.
- **Fix:** Use a two-tone ring (e.g. dark `#B34E08` outline with a white inner `box-shadow`) or per-section outline colours: dark orange on cream/white, current orange on navy/dark. `#B34E08` gives 4.80:1 on cream and 5.24:1 on white.
- **Verification:** Tab through both light and dark sections and measure outline colour against the adjacent background; require ≥3:1 everywhere.

### 6. No main landmark; large parts of the page sit outside landmarks
- **WCAG:** 1.3.1 Info and Relationships — A (landmark structure); related to 2.4.1 Bypass Blocks
- **Severity:** Moderate
- **Location:** `App.jsx` root — only `<header>`, `<footer>` and `<nav aria-label="Footer">` exist; no `<main>`
- **Evidence:** Live DOM landmarks: `header.poster-hero`, `footer.foot`, `nav[aria-label="Footer"]`. axe reported `landmark-one-main` (1 node) and `region` (28 nodes at 390 px). The first Tab stop is the logo link; there is no skip link. axe's `bypass` rule still passed.
- **User impact:** Screen-reader users cannot jump directly to the main content and must traverse a long linear page.
- **Fix:** Wrap everything after the demo banner / hero header and before the footer in `<main id="main-content">`, label major `<section>` elements with `aria-labelledby`, and add a first-focusable "Skip to main content" link.
- **Verification:** Accessibility snapshot shows `banner → main → contentinfo`; first Tab reveals the skip link and moves focus into `main`.

### 7. Dialog did not return focus to its trigger (audited build)
- **WCAG:** 2.4.3 Focus Order — A
- **Severity:** Serious (in the build that was exercised)
- **Location:** Original `CustomizerPanel.jsx` close handler and `App.jsx` `onClose={() => setCustomizerOpen(false)}`
- **Evidence:** Keyboard test: focus on "Shop the offer" → `Enter` → dialog opens with focus on "Close mug customizer"; `Escape` → dialog removed and `document.activeElement === document.body`. Focus was lost, so the next Tab restarted from the top of the page.
- **User impact:** Keyboard and screen-reader users lose their place after closing the customizer and must navigate from the beginning.
- **Fix / status:** The concurrently edited `CustomizerPanel.jsx` now stores `restoreFocusRef` and calls `restoreFocusRef.current.focus()` in its cleanup. This is the correct fix but **could not be verified** because the live build crashed on open at the end of the session (see scope note). Re-test after the prop mismatch is resolved.
- **Verification:** Open each of the three triggers, press `Escape`, and confirm focus returns to that exact trigger.

### 8. Customizer finish radios expose incorrect state and non-standard keyboard behaviour
- **WCAG:** 4.1.2 Name, Role, Value — A; 1.3.1 Info and Relationships — A
- **Severity:** Moderate
- **Location:** `CustomizerPanel.jsx` finish `fieldset` / `role="radiogroup"` with four `role="radio"` buttons
- **Evidence:** On open, the page had "Blue" selected, but all four dialog radios reported `aria-checked="false"`, while the helper text read "Midnight glaze". `ArrowRight` moved focus from "Midnight glaze" to "Kiln green" but did **not** change any `aria-checked` value; all four radios were separate Tab stops.
- **User impact:** Screen-reader users hear an unselected radio group that contradicts the selected finish text, and arrow keys do not select an option as the radio pattern promises.
- **Fix:** Pass the current colour into the panel and set `aria-checked={color === finish.hex}` on each radio. Add roving `tabIndex` (only the checked radio is a Tab stop), handle `ArrowLeft/ArrowRight/ArrowUp/ArrowDown` to move focus **and** select, and keep `Enter`/`Space` for activation — or replace the custom radios with native `<input type="radio">` elements.
- **Verification:** Accessibility snapshot shows exactly one `aria-checked="true"` on open; arrow keys move and select; only one radio is in the Tab order.

### 9. Background page scrolls behind the modal and is not marked inert
- **WCAG:** Not a direct failure; affects 2.4.3 Focus Order and 4.1.2 in practice
- **Severity:** Moderate
- **Location:** Audited `CustomizerPanel.jsx` overlay (`fixed inset-0` with no scroll lock)
- **Evidence:** With the dialog open at 390 px, a wheel scroll moved `window.scrollY` from 0 to 700. `aria-modal="true"` was present, but the underlying content remained scrollable for sighted keyboard users.
- **Fix / status:** The concurrent edit adds `document.body.style.overflow = 'hidden'` on mount and restores it on cleanup. Also consider `inert` on the page wrapper while the dialog is open. Re-test after integration.
- **Verification:** With the dialog open, wheel and arrow-key scrolling must not move the page behind it.

### 10. Form error is not programmatically tied to the email field
- **WCAG:** 3.3.1 Error Identification — A; 3.3.3 Error Suggestion — AA; 4.1.2 — A
- **Severity:** Minor
- **Location:** `CustomizerPanel.jsx` email input and `<p role="alert">`
- **Evidence:** The error paragraph exists with `role="alert"`, but the input has neither `aria-invalid` nor `aria-describedby`. With `not-an-email`, native `type="email"` constraint validation intercepted submission, so the custom alert never appeared in the test and focus moved to the input with the browser's own message.
- **User impact:** A screen reader may announce only a generic native validation bubble, and the field's error state is not exposed programmatically.
- **Fix:** Give the alert `id="request-email-error"`, add `aria-describedby="request-email-error"` and `aria-invalid={Boolean(error)}` to the input, and move focus to the field on failure. If the custom message should always win, add `noValidate` to the form.
- **Verification:** Submit an invalid address; the field exposes `aria-invalid="true"`, the alert text is announced once, and focus lands on the field.

### 11. Superscript links are tiny tap targets
- **WCAG:** 2.5.8 Target Size (Minimum) — AA
- **Severity:** Minor
- **Location:** `App.jsx` `98/100` link and method marker ``; `ThreeMugViewer.jsx` score link
- **Evidence:** Measured at 390 px: "Heat Score methodology" link 5.6 × 16 px, method `` 4.8 × 20 px. axe `target-size` passed because inline-in-sentence targets are exempt; the cinema swatches (22 × 22 px at ≤640 px) also pass via the 24 px spacing exception.
- **User impact:** Users with tremor or large fingers may struggle to hit the footnote links, even though they are conformant through the inline exception.
- **Fix:** Make the whole phrase "98/100 Heat Score" the link, or add vertical padding to the superscript anchors.
- **Verification:** Re-measure after the change; keep axe `target-size` passing.

### 12. Several text regions use 13 px body copy
- **WCAG:** Not a minimum-size failure; readability best practice
- **Severity:** Minor
- **Location:** `poster.css` `.cinema-top`, `.cinema-swatch-label`, `.notes`, `.foot`, `.color-name`, HUD
- **Evidence:** Computed font size 13 px at 390 px for these regions; callouts are 14 px. Contrast for the main ones passes (e.g. `.notes` `#5b5b58` on white = 6.81:1).
- **User impact:** Small text increases effort for low-vision users, especially on high-density mobile screens.
- **Fix:** Prefer 16 px for body copy where the layout allows, or at minimum keep the current sizes with sufficient line-height and no further reduction.
- **Verification:** Visual review at 390 px and 320 px.

---

## Automated cross-check (axe-core 4.10.3)

Run at 1258 px and 390 px, plus with the dialog open:

| Rule | Result | Notes |
|---|---|---|
| `color-contrast` | **4 violations** | Two `.btn-hot` buttons, HUD span and HUD strong value; third `.btn-hot` has identical CSS but was not visible to axe. Cyan methodology link missed by automation (manual finding #2). |
| `link-in-text-block` | **7 violations** | Method marker and six credit links — Level A. |
| `landmark-one-main` | **1 violation** | No `<main>`. |
| `region` | **28 nodes at 390 px** | Content outside landmarks. |
| `nested-interactive` | 1 node | Third-party browser-extension overlay; not page code. |
| `color-contrast` incomplete | 10–11 nodes | Gradients and pseudo-element backgrounds (print section, CSS tumblers) — contrast there must be checked manually. |
| Passed | 40–44 rules | Includes `image-alt`, `button-name`, `link-name`, `label`, `heading-order`, `aria-*`, `target-size`, `bypass`, `meta-viewport`, `role-img-alt` |

---

## Remediation priority

**Immediate (before any release)**
1. Fix CTA contrast (#1) and cinema HUD contrast (#2).
2. Underline the method/credits links (#3).
3. Resolve the narrow-screen callout overlap (#4).
4. Complete the customizer integration (pass `finishes`), then re-verify focus return, scroll lock and radio state (#7, #8, #9).
5. Add the `<main>` landmark and skip link (#6).

**Short-term**
6. Strengthen the focus indicator for light backgrounds (#5).
7. Associate the form error with the email field (#10).

**Ongoing**
8. Enlarge superscript link targets (#11) and review 13 px body copy (#12).
9. Arrange a real screen-reader pass (NVDA/Chromium, VoiceOver/Safari), voice-control spot check, forced-colors check and a literal 200% zoom pass. Conformance status cannot be raised above **NOT DETERMINED** for those untested combinations until then.

## Re-test note

Several findings depend on files that changed during this session. Once `App.jsx` and `CustomizerPanel.jsx` are consistent, re-run: (a) the three keyboard dialog flows with focus-return checks, (b) the axe tag set above at 390 px and 768 px, and (c) the contrast measurements for all CTA and HUD text.

