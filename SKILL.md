---
name: we-love-chile-design
description: Use this skill to generate well-branded interfaces and assets for We Love Chile (WLC) — a Brazilian travel brand for trips to Chile (snow, Andes, Atacama, wine) — for production or throwaway prototypes/mocks/slides. Contains essential design guidelines, colors, type, fonts, brand assets (logos, 20 icons, 9 decorative elements, mosaic stamps) and reusable UI + slide components for prototyping.
user-invocable: true
---

Read the `README.md` file within this skill first — it is the source of truth for
brand context, content fundamentals, visual foundations and iconography. Then
explore the other available files.

Key files:
- `colors_and_type.css` — import FIRST. All tokens: `@font-face`, color vars,
  semantic roles, type scale, radii, tinted shadows, spacing, and the `.wlc-art`
  element palette.
- `wlc-icons.js` — inline-SVG runtime. `WLC.icon(name)` (single-color, recolor via
  CSS `color`) and `WLC.element(name)` (multicolor, wrap in `.wlc-art`).
- `fonts/` — Lufga (18 weights) + 6 display families.
- `assets/` — `logos/`, `icons/` (20), `elements/` (9), `stamps/` (mosaic, 3 crops).
- `ui_kits/components/` — reusable React components (buttons, chips, tour cards,
  stats, seals) + a marketing-surface demo (`index.html`).
- `slides/` — colorful 16:9 slide-type deck (`index.html`) on `deck-stage.js`.
- `preview/` — Design-System reference cards.

Non-negotiables (full detail in README):
- Sentence case everywhere; eyebrow (ALL CAPS, tracked, 700) is the only uppercase role.
- pt-BR, "você" + first-person-plural brand voice; warm, practical, never salesy/corporate.
- 60-30-10: Alabaster ground / Space Cadet anchor / Imperial Red (or Chinese Yellow) accent.
- Brand icons only — no emoji, no generic icon libraries, no unicode glyphs as icons.
- Pill buttons; 20px cards; Space-Cadet-tinted shadows; warm borders (#E6DDD3); no gradients in product UI.
- Be colorful — accents, icons, stamps and cards are meant to be loud and joyful.

If creating visual artifacts (slides, mocks, throwaway prototypes), copy assets out
and produce static HTML files for the user to view. If working on production code,
copy assets and apply the rules here. If invoked with no other guidance, ask the
user what they want to build, ask a few focused questions, and act as an expert WLC
designer who outputs HTML artifacts or production code as needed.

> Caveat: the 9 decorative element SVGs lost their per-layer color data on export;
> `colors_and_type.css` reconstructs a vibrant on-brand mapping via `.wlc-art`. If
> exact element colors matter, ask the user to re-export them with embedded styles.
