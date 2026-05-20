# We Love Chile — Design System

> **We Love Chile (WLC)** é uma empresa brasileira de turismo especializada no Chile — neve, aventura, emoção. O brand é enérgico, aventureiro, caloroso e pessoal. Personalidade: o amigo que já foi ao Chile dezenas de vezes e vai te dar a mão até a porta do teleférico.

Este design system dá ao designer — humano ou agente — tudo que precisa para criar artefatos on-brand WLC: carrosséis Instagram, páginas de marketing, decks, posts sociais, welcome kits, e UI de produto.

---

## O que tem nesta pasta

| Path | Conteúdo |
|---|---|
| `README.md` | Você está aqui. |
| `SKILL.md` | Manifesto da skill — faz esta pasta ser uma Claude Skill. |
| `colors_and_type.css` | Todos os design tokens como CSS custom properties. **Importar primeiro.** |
| `fonts/` | 18 pesos Lufga + Summer Bold + Caferus Slim + Zupa-Lumpa + Blauer Brush + Chaloopswoo BD. |
| `assets/logos/` | 3 logos PNG (variações com fundo). |
| `assets/icons/` | 20 ícones SVG da marca (motivos: neve, aventura, natureza, símbolos Chile). |
| `assets/elements/` | 9 elementos gráficos SVG (shapes, frames, divisórias decorativas). |
| `assets/stamps/` | 3 estampas SVG + 3 JPGs com fundo (para overlays, selos sociais, finais de carrossel). |
| `assets/master/` | 236 assets mestres numerados (SVGs + PNGs, inclui ilustração da van e variações de logo). |
| `media-kit/` | Kit de mídia oficial (PDF). |
| `preview/` | HTMLs de specimen auto-contidos para cada conceito do design system. |

---

## Paleta — 9 cores oficiais

| Token CSS | Hex | Nome | Papel |
|---|---|---|---|
| `--wlc-imperial-red` | `#E74041` | Imperial Red | Primária · CTAs · destaque emocional |
| `--wlc-space-cadet` | `#242258` | Space Cadet | Âncora · textos · fundos sérios |
| `--wlc-powder-blue` | `#9FD9D8` | Powder Blue | Leveza · frescor · backgrounds suaves |
| `--wlc-green-blue` | `#2164AE` | Green Blue | Confiança · destaques secundários |
| `--wlc-alabaster` | `#F5EFE8` | Alabaster | Fundo principal · elegância neutra |
| `--wlc-midnight` | `#7C287B` | Midnight | Sofisticação · acentos premium |
| `--wlc-chinese-yellow` | `#FCB415` | Chinese Yellow | Energia · otimismo · tags e badges |
| `--wlc-terra-cotta` | `#EB6952` | Terra Cotta | Calor · acolhimento · par do red |
| `--wlc-skobeloff` | `#027071` | Skobeloff | Natureza · aventura · cor de apoio |

**Regra 60-30-10:**
60% Alabaster (fundo) · 30% Space Cadet ou Green Blue (estrutura) · 10% Imperial Red ou Chinese Yellow (acento).

---

## Tipografia

### Famílias disponíveis (arquivos locais em `fonts/`)

| Fonte | Arquivo | Papel | Notas |
|---|---|---|---|
| **Lufga** | `lufga-*.otf` (18 pesos) | Primária universal | Títulos, corpo, UI, carrosséis |
| **Summer Bold** | `Summer-Bold.otf` | Display expressivo | Frases de impacto, covers |
| **Caferus Slim** | `Caferus-Slim.otf` | Elegante / slim | Subtítulos, citações |
| **Blauer Brush** | `Blauer-Brush.otf` | Pincelada manual | Acentos script (como Chalkiez no WLB) |
| **Zupa-Lumpa** | `Zupa-Lumpa.ttf` | Expressivo / selos | Stamps, badges |
| **Chaloopswoo BD** | `Chaloopswoo-BD.ttf` | Decorativa | Display, logotipo |

### Escala tipográfica (`--fs-xs` → `--fs-6xl`)
12 · 14 · 16 · 18 · 22 · 28 · 36 · 48 · 64 · 88 · 120px

---

## Componentes

- **Botões primários:** fundo `--wlc-imperial-red`, texto branco, border-radius pill.
- **Botões secundários:** borda `--wlc-space-cadet`, fundo transparente.
- **Cards:** fundo `--bg-2` (branco quente), border-radius 20px, `--shadow-md`.
- **Chips/tags:** fundo `--wlc-chinese-yellow` ou `--wlc-powder-blue`, border-radius pill.
- **Eyebrow:** 11px, 700, ALL CAPS, letter-spacing .22em, cor `--accent`.

---

## Visual foundations

- Bordas: `#E6DDD3` (quente), nunca cool gray.
- Sombras tintadas com Space Cadet (`rgba(36,34,88,…)`).
- Radii generosos: cards 20px, modais 28px, chips/buttons pill.
- Sem gradientes em UI de produto.
- Sem emoji no chrome — usar os 20 ícones SVG da marca.
- Números grandes adoram `--wlc-chinese-yellow` com Lufga Black ou Zupa-Lumpa.

---

## Conteúdo e voz

**Idioma:** Português Brasileiro (primário). Espanhol onde adiciona cor local (nomes de passeios, lugares). Inglês só em contextos internacionais.

**Tom:** Amigo que já foi ao Chile e quer que você vá também. Prático, generoso, nunca vendedor. Fala com você, não sobre você.

**Pronomes:** "você" — nunca "cê". Primeira pessoa plural para a marca ("a gente te leva até a neve").

**Casing:** Sentence case em tudo — botões, headings, nav. ALL CAPS apenas em eyebrows. Title Case é red flag.

**Comprimento:** Headlines: 2-7 palavras. Parágrafos: 1-3 frases. Bullets são bem-vindos.

| Soa WLC | Não soa WLC |
|---|---|
| "Sua primeira vez na neve começa aqui." | "Reserve seu pacote premium agora." |
| "5 destinos, um guia, infinitas histórias." | "We Love Chile oferece pacotes personalizados." |
| "El Colorado te espera. E a neve também." | "Destination: El Colorado. Book today." |
| "A gente cuida do ônibus. Você cuida da memória." | "Transporte incluso no pacote." |

---

## Passeios do portfólio WLC (referência de contexto)

El Colorado · Valle Nevado · Farellones · Portillo · Tour Astronômico · Infinitum · Snow Lounge · Snow Mobile · Atacama · Rota Chile

---

## Assets de referência

- **20 ícones SVG** em `assets/icons/` — motivos de neve, aventura, natureza, Chile.
- **9 elementos SVG** em `assets/elements/` — shapes decorativos para frames e layouts.
- **3 estampas** em `assets/stamps/` — overlays e selos sociais.
- **236 assets mestres** em `assets/master/` — inclui van ilustrada, variações de logo, todas as peças do brand.
