# MUGUNION — Brand Guidelines

**Scope.** The verbal and visual identity as implemented in the current landing page (`src/App.jsx`, `src/poster.css`). This document records the values actually in use, not an aspiration. MUGUNION is a concept brand shown inside a design prototype; every price, offer, Heat Score and reservation request on the page is sample content.

---

## 1. Brand foundation

**Brand idea.** Bold, plain-spoken drinkware with nothing to hide — the mark says hello, the numbers show their work.

**Positioning.** For people who keep one mug on the desk for years, MUGUNION is the ceramic drinkware maker that prints your mark on the vessel and publishes the conditions behind its performance. Unlike mood-led mug brands, it pairs a poster-loud visual voice with a caveat attached to every claim.

**Personality.** Warm, blunt, hands-on. A workshop voice, not a boardroom voice.

**Promise.** What you see is what ships — the mark, the finish, the numbers, and the conditions behind them.

---

## 2. The mark

The identifier is an **original face glyph set above the wordmark**. It is drawn in SVG (`viewBox 0 0 62 34`): two filled dot eyes, a round-capped curved smile, and a short angled tick above them that reads as a brow/nose flick. The glyph is set in `currentColor` so it inherits ink on light fields and white on the navy field.

The wordmark beneath it is set in **Anton**, uppercase, `letter-spacing: 0.06em`, `line-height: 0.9`. Both the primary and printed product marks spell **MUGUNION** in capitals.

| Lockup | Glyph | Wordmark | Where it appears |
|---|---|---|---|
| Primary face mark | 62 × 34 | Anton, `clamp(26px, 3vw, 38px)` | Hero and home link |
| Light face mark | 62 × 34 | Same, white (`mark--light`) | Navy cinematic chapter |
| Mug face | 46 × 24 | Anton, 13px, "MUGUNION" | Ceramic product drawings |
| Tumbler mark | 38 × 20 | Anton, `clamp(13px, 1vw, 15px)` | Steel hero tumbler |

**Rules.** Keep the glyph directly above the wordmark, centred. Keep the original geometry — no emoji, no stock smiley, no stretching, no outline-only redraw, no recolor beyond ink, white, or inherited `currentColor`. The glyph may stand alone only as a decorative print on product artwork; never crop or hide the wordmark in a brand identification slot. Allow clear space of at least the glyph's cap height on all sides, and never place the lockup over a busy image.

---

## 3. Palette

| Role | Hex | Token | Use |
|---|---|---|---|
| Cream | `#fbf4ec` | `--cream` | Global ground and hero field |
| Ink | `#161615` | `--ink` | Primary type; demo banner and demo section field |
| Orange | `#f4781e` | `--orange` | Single accent: CTA fill, focus ring, hero disc, callout rules, viewer HUD, spec dots, demo emphasis |
| Red | `#e0392b` | `--red` | Promotional price only |
| Navy | `#0c1726` | `--navy` | Cinematic 3D chapter, with white type |
| Pale | `#f3f3f1` | `--pale` | Quiet alternating sections (available colors, closing) |
| Slate | `#3c4a60` | `--slate` | Script accent line and small labels on light fields |
| White | `#fff` | — | Secondary section fields; type on ink and navy |

Orange hover darkens to `#d96612`. Section-specific fields — the printing chapter's blue gradient (`#2f7fe0 → #0d479e → #082c6b`) and its yellow pill (`#e9b43c`) — belong to that section only and are not general brand colors.

**Contrast.** Ink on cream, pale or white; white on ink or navy. Orange is a fill with ink type; white-on-orange must not ship. Orange is never small text on a light field. Focus is a 3px ink outline with 4px offset on light fields, white on dark fields, never removed.

---

## 4. Typography

| Family | Role | Specification |
|---|---|---|
| **Anton** (fallback `Impact, sans-serif`) | Condensed display | Hero title, section labels, big mark, titles, wordmark. Weight 400, uppercase, tight leading 0.83–0.95; tracking from `-0.012em` at hero size to `0.06em` in the wordmark. |
| **Caveat** (fallback `cursive`) | Script accent | One line only: "of the" inside the hero title. Weight 700, `0.67em`, rotated `-5deg`, slate. Never body copy, labels or buttons. |
| **Inter** (fallback `Arial, sans-serif`) | Body and UI | All paragraphs, prices, buttons, navigation, notes and method text. Weights 600/700/800, leading 1.35–1.65, sentence case except designated small uppercase labels. |

Scale in use: hero `clamp(66px, 10.4vw, 164px)`; closing mark `clamp(64px, 12vw, 180px)`; printing title `clamp(52px, 7vw, 110px)`; section label `clamp(34px, 3.6vw, 52px)`; body 13–18px. At most two families carry a composition; Caveat is the single-script exception.

---

## 5. Voice

1. **Bold, not loud.** Short declarative sentences and imperative CTAs. No exclamation marks, countdowns or "act now" urgency. *Do:* "Reserve yours." / "Made to be seen." / "Pick a finish · watch the mug change."
2. **Plain-spoken.** Everyday nouns and concrete detail; no category jargon. *Do:* "400 ml / 14 oz. Hand-thrown ceramic travel mug with lid." / "Finish in colour." *Avoid:* "premium thermally-engineered beverage solutions".
3. **Honest with conditions.** Every performance or price claim carries its condition. *Do:* "100 pcs or more $2.99." / "No payment is taken here." / a score with its footnote and method link. *Avoid:* bare "best", "#1", "guaranteed" or "certified".
4. **Sample content stays labelled.** Prices, promo code, Heat Score and reservations are illustrative; the prototype notice stays visible. No invented endorsements, third-party verification or unsubstantiated superlatives.

**Tone by context.** Hero and CTAs: bold imperative. Product detail: plain and specific. Method and notes: exact and caveated. Prototype notice: direct and unmissable.

**Vocabulary.** Prefer *mark, finish, kiln, batch, reserve, heat retention, measured*. Keep "MUGUNION" as one word. No financial framing anywhere in copy.

---

## 6. Usage in the prototype

- **Page order:** prototype banner → cream hero → white features → blue custom-printing chapter → white interiors → pale available colors → navy cinematic 3D chapter → white lifestyle strip and notes → workshop strip → pale closing → ink prototype notice → white method and credits → footer.
- **Fields:** cream by default; white for editorial and product sections; pale for quiet transitions; navy for the scroll-driven 3D chapter; ink for the banner and prototype notice.
- **Accent discipline:** orange marks actions, selection, focus and instrumentation. Red is reserved for the sale price. Decorative SVG/orbit layers are `aria-hidden` and never carry copy.
- **Interaction:** orange CTA fill with hover and press feedback; ghost buttons on dark and pale fields; swatches expose `aria-pressed`; focus is always visible. Entrances use opacity and transform only, and reduced-motion keeps all content visible.
- **Score claim:** `98/100` is an illustrative concept measurement in this prototype. Before any launch it must rest on its stated test conditions, that it is a proprietary internal measure, that it is not a financial rating or third-party certification, and that results vary. An unlabelled or unsupported score is a ship blocker. (The on-page method block was removed; if the claim stays, restore a method link or relabel.)

---

## 7. Mandatory prototype disclaimer

The following copy must appear verbatim and unhidden in every build.

> **Prototype · Demo** — This is a design prototype, not a real store. No orders are taken and no payments are processed.

> **About this prototype.** This is a testing project and a design prototype, not the real MUGUNION website. It exists to show the branding, the visual direction and the idea behind a cup website maker: a bold poster-style product story with a live 3D viewer, colour matching and a clear path to a custom order. Everything here is illustrative. Prices, offers, Heat Scores and reservation requests are sample content; no orders are taken, no payment is collected, and no mug is shipped from this page.

> Product visuals are original CSS/SVG drawings or credited documentary photography. MUGUNION is a concept brand created for this demonstration.

**Rules.** The banner is the first element of the page and keeps `role="note"`. Never remove, collapse, shrink, or lower the contrast of the notice. Keep the method/credits section and the Heat Score footnote intact. Any screenshot, export or cropped placement that shows the page must include the banner or carry the same notice beside it.

---

## 8. Protection and monitoring

- **Marks.** The wordmark and face glyph are the identifiers; keep their geometry and pairing. Do not substitute emoji or third-party smileys, and do not let structural cues from the reference design leak into MUGUNION copy.
- **Claim gate.** Before shipping, check that no unlabelled score, price, or unsupported superlative appears, and that the disclaimer, banner, footnote and credits are present.
- **Consistency check.** Verify the palette tokens, font stacks, glyph geometry, disclaimer, score + disclaimer + credits and reduced-motion visibility after every build.
- **Change control.** Any change to the palette, type, mark or voice requires this document to be revised with a dated note.

---

**Status:** Current — reflects the landing page implementation. **Next review:** on any visual or copy change.

