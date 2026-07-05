# WLC Slide Kit

A colorful, ready-to-present 16:9 deck (`index.html`) covering the slide **types**
you'll reuse most. Built on `deck-stage.js`: arrow keys / click to navigate,
press `R` to reset, drag the thumbnail rail to reorder, print → one PDF page per
slide. Canvas is 1920×1080 and auto-scales to any screen.

## Run it
Open `slides/index.html`. It loads `../colors_and_type.css` (tokens + fonts),
`../wlc-icons.js` (brand icons/elements) and `deck-stage.js`.

## Slide types included
| # | Label | Pattern |
|---|---|---|
| 1 | Cover | Mosaic-stamp band, mono-cream wordmark, Summer-Bold headline, heart emblem. |
| 2 | Section | Full-bleed Imperial Red, giant Chaloopswoo numeral, Chalkiez title, element. |
| 3 | Agenda | Eyebrow + Lufga headline + icon-badge list rows. |
| 4 | Tours | Powder-blue ground, three tour cards with accent headers + Chaloopswoo prices. |
| 5 | Stats | Three huge Chaloopswoo numerals in brand colors with labels. |
| 6 | Quote | Skobeloff ground, Blauer-Brush kicker, Caferus-Slim pull-quote. |
| 7 | Compare | Two-column (Alabaster vs Midnight) "por conta própria vs com a WLC". |
| 8 | Closing | Imperial-Red CTA, Summer-Bold headline, pill buttons, round destination seal. |

## How content is authored
Slides are **static HTML** (directly editable — click any heading in edit mode and
retype). Brand icons and decorative elements are dropped in as placeholders and
hydrated on load:
- `<span data-icon="cactus" data-color="#fff"></span>` → recolored brand icon.
- `<span data-art="shuttle-van"></span>` → multicolor decorative element (`.wlc-art`).

Add a slide by copying a `<section class="s …">` block; add a new type by adding a
CSS block in the `<style>` head and a matching section. To add speaker notes, see
the "Speaker notes" skill — none are included by default.

## Conventions
Sentence case; eyebrow is the only uppercase role. Two grounds max per deck
(Alabaster + one accent). Expressive display fonts kept to ≤5 words. Big numbers in
Chaloopswoo. Brand icons only.
