# WLC Component Kit

Reusable, on-brand React components for **presentations and marketing surfaces**.
Cosmetic recreations — high visual fidelity, minimal logic — meant to be pieced
together quickly. The `index.html` assembles them into a typical WLC marketing view
(hero → tour cards → stat band → chips → buttons → seals) with light interactivity
(reserve / CTA toasts).

## Run it
Open `index.html`. It loads `../../colors_and_type.css` (tokens + fonts) and
`../../wlc-icons.js` (icon runtime), then React + Babel, then each component file.

## Files
| File | Exports | What |
|---|---|---|
| `Foundations.jsx` | `WLCIcon`, `WLCArt`, `Eyebrow` | Brand icon (recolor via `color`), decorative element (multicolor via `.wlc-art`), eyebrow label. |
| `Buttons.jsx` | `WLCButton` | Variants: primary / secondary / yellow / blue / ghost · sizes sm/md/lg · hover-lift + press-scale states. |
| `Chips.jsx` | `WLCChip` | Pill tags: yellow / powder / red / skob / midnight / blue / outline, optional brand icon. |
| `Cards.jsx` | `WLCTourCard` | The signature tour card — accent header w/ white icon, badge, Chaloopswoo price, reserve button. |
| `Stats.jsx` | `WLCStat`, `WLCSeal` | Big Chaloopswoo numeral + label; round Zupa-Lumpa destination seal. |

## Conventions baked in
- Sentence case everywhere; eyebrow is the only uppercase role.
- Pill buttons; 20px cards; Space-Cadet-tinted shadows.
- Brand icons only (no emoji / generic libraries).
- Colors pulled from `colors_and_type.css` vars — never hard-coded hexes in markup.

## Notes / blanks
There is no WLC application codebase in this project — the "product" is the
brand's presentation/marketing surface, so this kit covers those building blocks.
If a real product (app, booking flow, dashboard) exists, ask the user to attach
its code or Figma and a matching kit can be added.
