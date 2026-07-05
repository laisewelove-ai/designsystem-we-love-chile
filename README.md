# We Love Chile — Design System

> Energetic, adventurous, warm and personal. We Love Chile (WLC) is a Brazilian
> travel brand that takes Brazilians to Chile — snow, the Andes, Atacama, wine
> and unforgettable memories — and removes the logistical anxiety of a first trip
> abroad. This design system exists so any agent can build **bold, maximally
> colorful** WLC interfaces, slides and assets that look unmistakably on-brand.

This system is the implementation of directive **DI-003-wlc** (author: Iris,
2026-05-28). The directive text lives at `uploads/DI-003-wlc.md`.

---

## What this is

A folder of brand foundations + ready-to-use, colorful UI components built for
**presentations and marketing surfaces**. Everything is plain HTML/CSS/JSX you can
copy out: drop `colors_and_type.css` + `wlc-icons.js` into a page and you have the
full palette, fonts, icon set and decorative illustrations.

The brand's whole personality is **color**. Compositions use the 60-30-10 rule for
calm, but accents, icons, stamps and cards are allowed to be loud and joyful.

---

## Source material (provided)

All originals live in `uploads/` and were copied into the system:

- **`uploads/DI-003-wlc.md`** — the master design directive (palette, type, spacing,
  components, voice). The single source of truth.
- **Fonts** — 18 Lufga weights/italics + 6 display families (Summer Bold, Caferus
  Slim, Blauer Brush, Chalkiez, Zupa-Lumpa, Chaloopswoo BD). Copied to `fonts/`.
- **Logos** — horizontal wordmark (roxo), heart-of-icons emblem (colorido),
  monochrome cream (reverse). Copied to `assets/logos/`.
- **Icons** — 20 brand SVG silhouettes. Copied to `assets/icons/`.
- **Elements** — 9 decorative multi-layer SVG illustrations. Copied to `assets/elements/`.
- **Stamps** — geometric mosaic pattern in horizontal / médio / vertical crops
  (JPG + SVG). Copied to `assets/stamps/`.

> A larger master library of 236 numbered assets is referenced by the directive at
> `claude global backup/skills/we-love-chile-design/assets/master/` (54 MB) — **not**
> available in this project. If you need more illustrations or photography, ask the user.

---

## Content fundamentals — how WLC writes

**Voice:** a friend who has been to Chile dozens of times and genuinely wants *you*
to go too. Practical, generous, warm — **never** salesy or corporate.

- **Language:** Brazilian Portuguese (pt-BR).
- **Person:** speak to the reader as **"você"** (never "cê"). The brand speaks of
  itself in first-person plural — **"a gente te leva até a neve."**
- **Casing:** **sentence case everywhere** — buttons, headings, nav. Never Title
  Case, never ALL CAPS in running text. The *only* uppercase role is the **eyebrow**
  (category label): ALL CAPS, 11px, weight 700, generous letter-spacing.
- **Emoji:** **never** in the chrome/UI. Use the 20 brand SVG icons instead.
- **Expressive fonts are short:** Summer Bold, Blauer Brush, Chalkiez, Zupa Lumpa
  are for impact — **max 3–5 words**. Never body text.

**Canonical lines (use these as the tone reference):**
1. "Sua primeira vez na neve começa aqui."
2. "A gente cuida do ônibus. Você cuida da memória."
3. "El Colorado te espera. E a neve também."

**Avoid:** "We Love Chile oferece…" (corporate), Title Case, generic-agency copy,
numbers/stats with no human point, exclamation spam.

---

## Visual foundations

**Color (DI-003 §2).** Nine-color palette, used 60-30-10:
- 60% **Alabaster** `#F5EFE8` — the warm canvas, never pure white.
- 30% **Space Cadet** `#242258` — the navy anchor: text, icons, serious grounds.
- 10% **Imperial Red** `#E74041` — the primary CTA / emotional accent / wordmark.
  Never used for body text.
- Accents to turn up the volume: **Green Blue** `#2164AE`, **Chinese Yellow**
  `#FCB415`, **Powder Blue** `#9FD9D8`, **Terra Cotta** `#EB6952`, **Midnight**
  `#7C287B`, **Skobeloff** `#027071`.

**Type (DI-003 §3).** **Lufga** is the universal family (100–900) — 700+ for
headlines, 400–500 for body. Display families are accents only (max 3–5 words):
Summer Bold (covers), Chalkiez (headlines/seals), Blauer Brush (emotional script),
Zupa Lumpa (stamps/badges), Chaloopswoo BD (big numerals / logo display), Caferus
Slim (elegant subtitles & quotes). Big numbers love Chinese Yellow + Chaloopswoo/Lufga Black.

**Spacing.** 8px base unit. Tokens xs 4 · sm 8 · md 16 · lg 24 · xl 40 · 2xl 64.

**Backgrounds.** The default ground is flat warm Alabaster. For energy, use the
**geometric mosaic stamp** (full-color flat illustration band) as section dividers,
cover bands and full-bleed panels — or solid blocks of a single accent color.
**No gradients in product UI** (DI-003 §5). Decorative SVG elements (van, moai,
portal, mosaic) add flat-brand color where imagery is needed.

**Imagery.** Photographic style is warm, golden, adventurous — snow, epic
landscapes, real people on tours. Illustration style is flat, geometric, multicolor
(see the heart emblem and mosaic stamp). Never cold/desaturated.

**Cards.** Warm surface (cream/white), **20px** radius, **Space-Cadet-tinted**
shadow (`rgba(36,34,88,…)`) — never a neutral gray shadow. Often topped with a
solid accent-color header holding a white brand icon.

**Borders.** Warm hairline `#E6DDD3`. **Never** cool gray.

**Radii.** Cards 20px · modals 28px · chips & buttons pill (999px) · small 10px.

**Shadows / elevation.** All tinted with Space Cadet:
`--shadow-sm/md/lg`. Primary CTAs may use a red-tinted pop shadow (`--shadow-pop`).

**Buttons & states.**
- Primary: solid Imperial Red, white text, pill, red-tinted shadow.
- Secondary: transparent, 1.5px Space Cadet border.
- Also: solid Chinese Yellow (navy text), ghost (Green Blue text).
- **Hover:** lift + slightly deepen the fill (≈8% darker), shadow grows.
- **Press:** scale down to ~0.97, shadow shrinks. No color inversion.
- **Focus:** 3px ring in the button's own hue at low alpha.

**Animation.** Friendly and quick. Ease-out, ~160–240ms. Gentle lifts and fades;
a subtle overshoot/bounce is on-brand for playful moments (badges, stamps landing).
Never slow, never linear, never flashy parallax.

**Transparency / blur.** Used sparingly — soft Powder-Blue tints, light scrims over
photos for text legibility. Not a glassmorphism brand.

---

## Iconography

WLC uses its **own closed icon set** — 20 flat geometric SVG silhouettes in
`assets/icons/` (Andes, cordilheira, pine, araucária, cactus, cloud, compass,
binoculars, flag, map of Chile, traditional house, church, building, stairway,
moai/stone, wine glass, pot, beach umbrella…). Motifs: snow, adventure, nature,
Chile symbols. **Never mix with generic icon libraries (Lucide/Heroicons/etc.) and
never use emoji or unicode glyphs as icons** (DI-003 §5–6).

**How they ship & how to use them.** The source SVGs were exported with their fill
classes stripped, so on their own they render flat black. We solved this in
**`wlc-icons.js`**, the single icon/element runtime:

- **Icons** are normalized to `fill="currentColor"` single-color silhouettes.
  Recolor any icon by setting CSS `color`:
  ```html
  <script src="wlc-icons.js"></script>
  <span style="color:#E74041" id="ic"></span>
  <script>ic.innerHTML = WLC.icon('cactus');</script>
  ```
  This is inline SVG (not `<img>`/CSS-mask) on purpose — it survives html-to-image
  capture and PPTX export, where CSS `mask` does not.
- **Decorative elements** keep their multi-layer structure; their per-layer colors
  are reconstructed via a scoped palette in `colors_and_type.css`. Wrap in `.wlc-art`:
  ```html
  <span class="wlc-art" style="width:120px">…</span>
  <script>document.querySelector('.wlc-art').innerHTML = WLC.element('shuttle-van');</script>
  ```
  ⚠️ **Caveat:** the element color mapping is *reconstructed* (vibrant + on-brand),
  not the artist's original assignment, because the source files lost their color
  data on export. If exact element colors matter, ask the user to re-export the
  element SVGs with embedded styles (or supply PNGs).

Available names: `WLC.iconNames` (20) and `WLC.elementNames` (9).

**Logos** (`assets/logos/`): horizontal wordmark (roxo) is the primary lockup; mono
cream for dark grounds; the heart-of-icons emblem for expressive/brand moments.
**Stamps** (`assets/stamps/`): full-color mosaic pattern — decorative, never behind
small text without a scrim.

---

## Index — what's in this folder

| Path | What |
|---|---|
| `README.md` | This file — brand context, content + visual foundations, iconography. |
| `colors_and_type.css` | All tokens: `@font-face`, color vars, semantic roles, type scale, radii, shadows, spacing, `.wlc-art` element palette. **Import this first.** |
| `wlc-icons.js` | Inline-SVG runtime: `WLC.icon(name)` + `WLC.element(name)`. |
| `SKILL.md` | Agent-Skills manifest (for use in Claude Code). |
| `fonts/` | Lufga (18) + 6 display families. |
| `assets/logos/` | 3 logo lockups (PNG). |
| `assets/icons/` | 20 brand icon SVGs. |
| `assets/elements/` | 9 decorative element SVGs. |
| `assets/stamps/` | Mosaic pattern, 3 crops (JPG + SVG). |
| `preview/` | 16 Design-System tab cards (colors, type, spacing, components, brand). |
| `slides/` | Presentation component kit — colorful 16:9 slide templates. See `slides/README.md`. |
| `ui_kits/components/` | Reusable building-block components (buttons, chips, cards, stats, seals). See its README. |
| `uploads/` | Original provided files (kept for reference). |

**Start here:** open `slides/index.html` for the slide deck, or
`ui_kits/components/index.html` for the component gallery.
