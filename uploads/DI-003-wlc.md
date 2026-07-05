---
tipo: diretriz
codigo: DI-003-wlc
titulo: Design System — We Love Chile
tags: [design-system, wlc, marca, visual, tipografia, cores]
autora: Iris
data: 2026-05-28
status: ativo
---

# DI-003-wlc — Design System · We Love Chile

> **Lida por todo agente criativo antes de qualquer entrega WLC.** Iris é autora; Charta, Pixel e Félix apenas leem. Edições passam pela Iris via [[SOP-014-criar-design-system]].

Assets físicos (fontes, CSS de tokens, logos, ícones, elementos, stamps, media-kit) vivem em:
`Wiki equipe/Diretrizes/DI-003-wlc-assets/`

> Master com 236 assets numerados permanece em `claude global backup/skills/we-love-chile-design/assets/master/` (54 MB — não duplicado).

---

## 1. Identidade

- **Nome da marca:** We Love Chile (WLC)
- **Descritores de voz/tom:** enérgico, aventureiro, caloroso, pessoal
- **Público:** brasileiros que querem ir ao Chile pela primeira vez (ou pela décima) — buscam neve, aventura e memórias inesquecíveis, mas sentem insegurança logística

---

## 2. Paleta de cores

| Papel | Token | Valor | Intenção |
|---|---|---|---|
| Primária | `--wlc-imperial-red` | `#E74041` | CTAs obrigatórios, destaque emocional, wordmark. Nunca em texto corrido. |
| Âncora | `--wlc-space-cadet` | `#242258` | Textos, ícones, fundos sérios. O "azul-marinho" da WLC. |
| Fundo principal | `--wlc-alabaster` | `#F5EFE8` | Canvas. 60% da composição. Elegante e neutro. |
| Destaque secundário | `--wlc-green-blue` | `#2164AE` | Confiança, botões alternativos, destaques secundários. |
| Acento quente | `--wlc-chinese-yellow` | `#FCB415` | Energia, tags, badges, numerais de destaque. |
| Suave / frescor | `--wlc-powder-blue` | `#9FD9D8` | Backgrounds suaves, chips, leveza. |
| Calor / par do red | `--wlc-terra-cotta` | `#EB6952` | Acolhimento. Par perfeito ao Imperial Red. |
| Premium / parco | `--wlc-midnight` | `#7C287B` | Sofisticação. Usar com parcimônia. |
| Natureza / aventura | `--wlc-skobeloff` | `#027071` | Verde-petróleo. Representa paisagens e aventura. |

**Regra 60-30-10:** 60% Alabaster · 30% Space Cadet ou Green Blue · 10% Imperial Red ou Chinese Yellow.

---

## 3. Tipografia

| Papel | Família | Pesos | Uso |
|---|---|---|---|
| Primária universal | **Lufga** | 100–900 (18 pesos) | Títulos, corpo, UI, carrosséis. 700+ para headlines, 400–500 para corpo. |
| Display expressivo | **Summer Bold** | Bold | Frases de impacto em carrosséis e covers. Máx 3–5 palavras. |
| Elegante / slim | **Caferus Slim** | Slim | Subtítulos, citações, legendas sofisticadas. |
| Pincelada manual | **Blauer Brush** | Regular | Acentos de script, palavras-chave emocionais. Segue a cor do accent. Máx 3–5 palavras. |
| Display cross-marca | **Chalkiez** | Regular | Headlines de impacto, stamps, selos. Máx 3–5 palavras. |
| Expressivo / selos | **Zupa-Lumpa** | Regular | Stamps, badges, carimbos de destino. |
| Decorativa | **Chaloopswoo BD** | Bold | Números de destaque, logotipo display. |

**Regras absolutas:**
- Sentence case em tudo — botões, headings, nav. Nunca Title Case ou ALL CAPS no corpo.
- Eyebrow/categoria: ALL CAPS + letter-spacing generoso, 11px, peso 700.
- Summer, Blauer Brush, Chalkiez: máximo 3–5 palavras por uso. São expressivas, nunca corpo de texto.

---

## 4. Escala de espaçamento

Unidade base: **8px**

| Token | Valor |
|---|---|
| `--space-xs` | 4px |
| `--space-sm` | 8px |
| `--space-md` | 16px |
| `--space-lg` | 24px |
| `--space-xl` | 40px |
| `--space-2xl` | 64px |

---

## 5. Componentes visuais

- **Botões primários:** fundo `--wlc-imperial-red`, texto branco, border-radius pill.
- **Botões secundários:** borda `--wlc-space-cadet`, fundo transparente.
- **Cards:** fundo branco quente, border-radius 20px, sombra tintada com Space Cadet.
- **Chips/tags:** fundo `--wlc-chinese-yellow` ou `--wlc-powder-blue`, border-radius pill.
- **Bordas:** `#E6DDD3` (quente), nunca cool gray.
- **Radii:** cards 20px · modais 28px · chips/botões pill.
- **Sombras:** tintadas com Space Cadet (`rgba(36,34,88,…)`).
- **Gradientes em UI de produto:** proibidos.
- **Emoji no chrome:** proibido — usar os 20 ícones SVG da marca em `assets/icons/`.
- **Números grandes:** adoram `--wlc-chinese-yellow` com Lufga Black ou Zupa-Lumpa.

---

## 6. Estilo de imagens

- **Fotográfico:** quente, dourado, aventureiro. Neve, paisagens épicas, pessoas reais em passeios.
- **Ilustração:** van ilustrada, elementos decorativos SVG em `assets/elements/`. Estilo flat-brand.
- **Ícones:** 20 ícones SVG da marca (`assets/icons/`) — motivos de neve, aventura, natureza, símbolos Chile. Nunca misturar com bibliotecas genéricas.

---

## 7. Voz — exemplos canônicos

1. "Sua primeira vez na neve começa aqui."
2. "A gente cuida do ônibus. Você cuida da memória."
3. "El Colorado te espera. E a neve também."

**Tom:** amigo que já foi ao Chile dezenas de vezes e quer que você vá também. Prático, generoso, nunca vendedor.

**Pronomes:** "você", nunca "cê". Primeira pessoa plural para a marca ("a gente te leva até a neve").

**O que evitar:** "We Love Chile oferece…" (corporativo) · Title Case · texto de agência genérica.

---

## 8. Portfólio de referência (passeios WLC)

El Colorado · Valle Nevado · Farellones · Portillo · Tour Astronômico · Infinitum · Snow Lounge · Snow Mobile · Atacama · Rota Chile

---

## Referências

- [[DI-001-convencoes-de-nomeacao]]
- [[SOP-014-criar-design-system]]
- [[SOP-015-auditar-conformidade-design-system]]
- [[DI-003-design-system]] — índice master dos design systems
