# CONTEXTO-CSS

## Objetivo

Mapeamento estrutural das folhas de estilo (CSS) do projeto.

Cada arquivo apresenta:

- Importações externas (`@import`).
- Variáveis CSS (`--*`) declaradas e seus valores.
- Seletores, Media Queries e Keyframes identificados.
- Resumo automático da responsabilidade visual de cada bloco.

## Informações da auditoria

- Pasta analisada: `C:\Users\39609\Downloads\ArquivosProjeto`
- Arquivos encontrados: 14
- Escopo: arquivos .css e suas subpastas.

---

## Arquivo: `css\base\base.css`

**Resumo do conteúdo:** 26 blocos de estilo | 0 variáveis | 0 importações.

### Seletores e Regras

| Seletor / Regra | Tipo | O que estiliza | Propriedades principais |
|---|---|---|---|
| `*, *::before, *::after` (linha 1) | Pseudo-classe/elemento | Estilização visual geral. | box-sizing |
| `*` (linha 6) | Seletor | Espaçamento e dimensões. | margin |
| `html` (linha 10) | Seletor | Estilização visual geral. | -webkit-text-size-adjust, tab-size |
| `body` (linha 15) | Seletor | Cores e fundo; Tipografia; Espaçamento e dimensões. | min-height, font-family, font-size, line-height, color, background, -webkit-font-smoothing |
| `img, svg, video, canvas` (linha 25) | Seletor | Espaçamento e dimensões. | display, max-width |
| `button, input, select, textarea` (linha 33) | Seletor | Cores e fundo. | font, color |
| `button` (linha 41) | Seletor | Estilização visual geral. | cursor |
| `textarea` (linha 45) | Seletor | Estilização visual geral. | resize |
| `table` (linha 49) | Seletor | Estilização visual geral. | border-collapse |
| `[hidden]` (linha 53) | Seletor | Estilização visual geral. | display |
| `h1, h2, h3, h4, h5, h6` (linha 57) | Seletor | Tipografia; Espaçamento e dimensões. | font-family, font-weight, line-height, text-wrap |
| `h1` (linha 71) | Seletor | Tipografia. | font-size |
| `h2` (linha 75) | Seletor | Tipografia. | font-size |
| `h3` (linha 79) | Seletor | Tipografia. | font-size |
| `h4, h5, h6` (linha 83) | Seletor | Tipografia. | font-size |
| `p` (linha 89) | Seletor | Estilização visual geral. | text-wrap |
| `a` (linha 93) | Seletor | Cores e fundo. | color, text-underline-offset |
| `a:hover` (linha 98) | Pseudo-classe/elemento | Estilização visual geral. | text-decoration-thickness |
| `strong, b` (linha 102) | Seletor | Tipografia. | font-weight |
| `small` (linha 107) | Seletor | Tipografia. | font-size |
| `code, pre, kbd` (linha 111) | Seletor | Tipografia. | font-family, font-size |
| `::selection` (linha 118) | Pseudo-classe/elemento | Cores e fundo. | background |
| `:focus-visible` (linha 122) | Pseudo-classe/elemento | Bordas e sombras. | outline, outline-offset, border-radius |
| `:focus:not(:focus-visible)` (linha 130) | Pseudo-classe/elemento | Bordas e sombras. | outline |
| `.oculto-visual` (linha 134) | Seletor | Posicionamento (absolute); Espaçamento e dimensões; Bordas e sombras. | position, width, height, padding, margin, overflow, clip-path, white-space (+1) |
| `@media (prefers-reduced-motion: reduce)` (linha 148) | Media Query | Regra responsiva / condição de mídia (@media (prefers-reduced-motion: reduce)). | animation-duration, animation-iteration-count, transition-duration, scroll-behavior |

---

## Arquivo: `css\base\tokens.css`

**Resumo do conteúdo:** 7 blocos de estilo | 47 variáveis | 1 importações.

### Importações (`@import`)

- `url("https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400`

### Variáveis CSS

| Variável | Valor | Linha |
|---|---|---|
| `--fundo` | `light-dark(#F3F5F7, #0F1420)` | 7 |
| `--superficie` | `light-dark(#FFFFFF, #182033)` | 8 |
| `--tinta` | `light-dark(#17213A, #E8ECF5)` | 9 |
| `--tinta-suave` | `light-dark(#4A5573, #A3AEC8)` | 10 |
| `--borda` | `light-dark(#D6DBE4, #2B3550)` | 11 |
| `--realce` | `light-dark(#E8ECF4, #202A42)` | 12 |
| `--caneta` | `light-dark(#2747D9, #8FA6FF)` | 14 |
| `--sobre-caneta` | `light-dark(#FFFFFF, #0F1420)` | 15 |
| `--grifo` | `#FFE24A` | 16 |
| `--grifo-suave` | `color-mix(in srgb, var(--grifo) 40%, transparent)` | 17 |
| `--sobre-grifo` | `#17213A` | 18 |
| `--ok` | `light-dark(#1E8A5F, #4FC08D)` | 19 |
| `--alerta` | `light-dark(#C7364A, #FF7A8A)` | 20 |
| `--fundo` | `#F4ECD8` | 36 |
| `--superficie` | `#FBF5E6` | 37 |
| `--tinta` | `#433422` | 38 |
| `--tinta-suave` | `#6B5A44` | 39 |
| `--borda` | `#DDD0B3` | 40 |
| `--realce` | `#EBE0C6` | 41 |
| `--caneta` | `#2A45B8` | 42 |
| `--ok` | `#1E7A55` | 43 |
| `--alerta` | `#B3304A` | 44 |
| `--fonte-titulo` | `"Bricolage Grotesque", "Segoe UI", system-ui, sans-serif` | 50 |
| `--fonte-texto` | `"Atkinson Hyperlegible", "Segoe UI", system-ui, sans-serif` | 51 |
| `--fonte-codigo` | `ui-monospace, "Cascadia Code", Consolas, monospace` | 52 |
| `--tamanho-pequeno` | `0.875rem` | 54 |
| `--tamanho-base` | `1rem` | 55 |
| `--tamanho-medio` | `1.125rem` | 56 |
| `--tamanho-grande` | `1.5rem` | 57 |
| `--tamanho-titulo` | `clamp(1.75rem, 1.4rem + 1.5vw, 2.5rem)` | 58 |
| `--espaco-1` | `0.25rem` | 64 |
| `--espaco-2` | `0.5rem` | 65 |
| `--espaco-3` | `0.75rem` | 66 |
| `--espaco-4` | `1rem` | 67 |
| `--espaco-5` | `1.5rem` | 68 |
| `--espaco-6` | `2.5rem` | 69 |
| `--raio-controle` | `6px` | 71 |
| `--raio-painel` | `12px` | 72 |
| `--sombra-painel` | `0 1px 2px light-dark(rgb(23 33 58 / 8%), rgb(0 0 0 / 40%)),     0 8px 24px light-dark(rgb(23 33 58 / 8%), rgb(0 0 0 / 30%))` | 74 |
| `--nav-largura` | `5rem` | 81 |
| `--nav-altura` | `4rem` | 82 |
| `--leitura-largura` | `70ch` | 83 |
| `--z-nav` | `10` | 85 |
| `--z-modal` | `20` | 86 |
| `--z-toast` | `30` | 87 |
| `--duracao` | `160ms` | 89 |
| `--curva` | `cubic-bezier(0.2, 0, 0, 1)` | 90 |

### Seletores e Regras

| Seletor / Regra | Tipo | O que estiliza | Propriedades principais |
|---|---|---|---|
| `:root` (linha 1) | Escopo Global | Declaração de variáveis CSS. | color-scheme, --fundo, --superficie, --tinta, --tinta-suave, --borda, --realce, --caneta (+6) |
| `:root[data-tema="claro"]` (linha 21) | Escopo Global | Estilização visual geral. | color-scheme |
| `:root[data-tema="escuro"]` (linha 27) | Escopo Global | Estilização visual geral. | color-scheme |
| `:root[data-tema="sepia"]` (linha 31) | Escopo Global | Declaração de variáveis CSS. | color-scheme, --fundo, --superficie, --tinta, --tinta-suave, --borda, --realce, --caneta (+2) |
| `:root` (linha 45) | Escopo Global | Declaração de variáveis CSS. | --fonte-titulo, --fonte-texto, --fonte-codigo, --tamanho-pequeno, --tamanho-base, --tamanho-medio, --tamanho-grande, --tamanho-titulo |
| `:root` (linha 59) | Escopo Global | Declaração de variáveis CSS. | --espaco-1, --espaco-2, --espaco-3, --espaco-4, --espaco-5, --espaco-6, --raio-controle, --raio-painel (+1) |
| `:root` (linha 76) | Escopo Global | Declaração de variáveis CSS. | --nav-largura, --nav-altura, --leitura-largura, --z-nav, --z-modal, --z-toast, --duracao, --curva |

---

## Arquivo: `css\components\avisos.css`

**Resumo do conteúdo:** 14 blocos de estilo | 0 variáveis | 0 importações.

### Seletores e Regras

| Seletor / Regra | Tipo | O que estiliza | Propriedades principais |
|---|---|---|---|
| `.toasts` (linha 1) | Seletor | Layout Flexbox; Posicionamento (fixed); Cores e fundo; Espaçamento e dimensões; Bordas e sombras. | position, inset, width, display, flex-direction, gap, margin, padding (+5) |
| `.toast` (linha 16) | Seletor | Layout Flexbox; Cores e fundo; Espaçamento e dimensões; Bordas e sombras; Animações e transições. | display, align-items, gap, padding, color, background, border, border-left (+4) |
| `.toast--ok` (linha 31) | Seletor | Cores e fundo. | border-left-color |
| `.toast--erro` (linha 35) | Seletor | Cores e fundo. | border-left-color |
| `@keyframes toast-entrar` (linha 39) | Animação | Definição de animação quadro a quadro (@keyframes toast-entrar). | opacity, transform |
| `@media (min-width: 48rem)` (linha 46) | Media Query | Regra responsiva / condição de mídia (@media (min-width: 48rem)). | inset, width |
| `.vazio` (linha 53) | Seletor | Layout Flexbox; Espaçamento e dimensões. | display, flex-direction, align-items, gap, max-width, padding |
| `.vazio__titulo` (linha 64) | Seletor | Tipografia. | font-family, font-size, font-weight |
| `.vazio__texto` (linha 70) | Seletor | Cores e fundo. | color |
| `.carregando` (linha 74) | Seletor | Layout Flexbox; Cores e fundo; Espaçamento e dimensões. | display, align-items, gap, padding, color |
| `.carregando__roda` (linha 84) | Seletor | Cores e fundo; Espaçamento e dimensões; Bordas e sombras; Animações e transições. | width, height, border, border-top-color, border-radius, animation |
| `@keyframes carregando-girar` (linha 93) | Animação | Definição de animação quadro a quadro (@keyframes carregando-girar). | transform |
| `.erro` (linha 99) | Seletor | Layout Flexbox; Cores e fundo; Espaçamento e dimensões; Bordas e sombras. | display, flex-direction, align-items, gap, padding, background, border, border-radius |
| `.erro__titulo` (linha 110) | Seletor | Cores e fundo; Tipografia. | color, font-weight |

---

## Arquivo: `css\components\botoes.css`

**Resumo do conteúdo:** 15 blocos de estilo | 2 variáveis | 0 importações.

### Variáveis CSS

| Variável | Valor | Linha |
|---|---|---|
| `--primario` | `hover {   background: color-mix(in srgb, var(--caneta) 85%, var(--tinta))` | 42 |
| `--perigo` | `hover {   background: color-mix(in srgb, var(--alerta) 12%, var(--superficie))` | 57 |

### Seletores e Regras

| Seletor / Regra | Tipo | O que estiliza | Propriedades principais |
|---|---|---|---|
| `.btn` (linha 1) | Seletor | Layout Flexbox; Cores e fundo; Tipografia; Espaçamento e dimensões; Bordas e sombras; Animações e transições. | display, align-items, justify-content, gap, min-height, padding, color, font-weight (+6) |
| `.btn:hover` (linha 17) | Pseudo-classe/elemento | Cores e fundo. | background, border-color |
| `.btn:active` (linha 22) | Pseudo-classe/elemento | Animações e transições. | transform |
| `.btn svg` (linha 26) | Seletor | Espaçamento e dimensões. | width, height, flex |
| `.btn--primario` (linha 32) | Seletor | Cores e fundo. | color, background, border-color |
| `.btn--primario:hover` (linha 40) | Pseudo-classe/elemento | Cores e fundo. | background, border-color |
| `.btn--sutil` (linha 45) | Seletor | Cores e fundo. | background, border-color |
| `.btn--perigo` (linha 50) | Seletor | Cores e fundo. | color, border-color |
| `.btn--perigo:hover` (linha 55) | Pseudo-classe/elemento | Cores e fundo. | background, border-color |
| `.btn--grande` (linha 60) | Seletor | Tipografia; Espaçamento e dimensões. | min-height, padding, font-size |
| `.btn--icone` (linha 68) | Seletor | Espaçamento e dimensões. | width, padding |
| `.btn:disabled, .btn[aria-disabled="true"]` (linha 73) | Seletor | Estilização visual geral. | opacity, pointer-events |
| `.btn[aria-busy="true"]` (linha 81) | Seletor | Estilização visual geral. | pointer-events |
| `.btn[aria-busy="true"]::after` (linha 85) | Pseudo-classe/elemento | Cores e fundo; Espaçamento e dimensões; Bordas e sombras; Animações e transições. | content, width, height, border, border-right-color, border-radius, animation |
| `@keyframes btn-girar` (linha 95) | Animação | Definição de animação quadro a quadro (@keyframes btn-girar). | transform |

---

## Arquivo: `css\components\formularios.css`

**Resumo do conteúdo:** 16 blocos de estilo | 0 variáveis | 0 importações.

### Seletores e Regras

| Seletor / Regra | Tipo | O que estiliza | Propriedades principais |
|---|---|---|---|
| `.campo` (linha 1) | Seletor | Layout Flexbox; Espaçamento e dimensões. | display, flex-direction, gap |
| `.campos` (linha 6) | Seletor | Layout Grid; Espaçamento e dimensões. | display, gap, grid-template-columns |
| `.campo__rotulo` (linha 12) | Seletor | Tipografia. | font-weight |
| `.campo__ajuda` (linha 16) | Seletor | Cores e fundo; Tipografia. | color, font-size |
| `.campo__erro` (linha 21) | Seletor | Cores e fundo; Tipografia. | color, font-size, font-weight |
| `.campo input:not([type="checkbox"], [type="radio"], [type="file"]), .campo select, .campo textarea` (linha 27) | Seletor | Cores e fundo; Espaçamento e dimensões; Bordas e sombras; Animações e transições. | width, min-height, padding, color, background, border, border-radius, transition |
| `.campo input:hover, .campo select:hover, .campo textarea:hover` (linha 42) | Pseudo-classe/elemento | Cores e fundo. | border-color |
| `.campo input:focus-visible, .campo select:focus-visible, .campo textarea:focus-visible` (linha 48) | Pseudo-classe/elemento | Cores e fundo. | border-color |
| `.campo textarea` (linha 54) | Seletor | Espaçamento e dimensões. | min-height |
| `.campo input:disabled, .campo select:disabled, .campo textarea:disabled` (linha 58) | Seletor | Cores e fundo. | opacity, background |
| `input[type="checkbox"], input[type="radio"]` (linha 65) | Seletor | Cores e fundo; Espaçamento e dimensões. | width, height, accent-color |
| `.campo--erro input, .campo--erro select, .campo--erro textarea` (linha 72) | Seletor | Cores e fundo. | border-color |
| `.solte-aqui` (linha 78) | Seletor | Layout Flexbox; Cores e fundo; Tipografia; Espaçamento e dimensões; Bordas e sombras; Animações e transições. | display, flex-direction, align-items, justify-content, gap, min-height, padding, color (+6) |
| `.solte-aqui:hover, .solte-aqui--ativo` (linha 97) | Pseudo-classe/elemento | Cores e fundo. | color, background, border-color |
| `.solte-aqui:focus-within` (linha 104) | Pseudo-classe/elemento | Bordas e sombras. | outline, outline-offset |
| `.solte-aqui input[type="file"]` (linha 109) | Seletor | Posicionamento (absolute); Espaçamento e dimensões. | position, width, height, opacity |

---

## Arquivo: `css\components\listas.css`

**Resumo do conteúdo:** 20 blocos de estilo | 0 variáveis | 0 importações.

### Seletores e Regras

| Seletor / Regra | Tipo | O que estiliza | Propriedades principais |
|---|---|---|---|
| `.lista` (linha 1) | Seletor | Cores e fundo; Espaçamento e dimensões; Bordas e sombras. | margin, padding, list-style, background, border, border-radius, overflow |
| `.lista > li + li` (linha 10) | Seletor | Estilização visual geral. | border-top |
| `.linha` (linha 14) | Seletor | Layout Grid; Cores e fundo; Tipografia; Espaçamento e dimensões; Bordas e sombras. | display, grid-template-columns, align-items, gap, width, padding, color, text-align (+4) |
| `a.linha, button.linha` (linha 29) | Seletor | Animações e transições. | cursor, transition |
| `a.linha:hover, button.linha:hover` (linha 35) | Pseudo-classe/elemento | Cores e fundo. | background |
| `.linha__titulo` (linha 40) | Seletor | Tipografia. | font-weight, overflow-wrap |
| `.linha__meta` (linha 45) | Seletor | Layout Flexbox; Cores e fundo; Tipografia; Espaçamento e dimensões. | display, flex-wrap, align-items, gap, color, font-size |
| `.linha__acoes` (linha 54) | Seletor | Layout Flexbox; Espaçamento e dimensões. | display, align-items, gap |
| `.linha--atual` (linha 60) | Seletor | Cores e fundo. | border-left-color, background |
| `.linha--concluida .linha__titulo` (linha 65) | Seletor | Cores e fundo; Tipografia. | color, font-weight, text-decoration |
| `.selo` (linha 71) | Seletor | Layout Flexbox; Cores e fundo; Tipografia; Espaçamento e dimensões; Bordas e sombras. | display, align-items, padding, color, font-size, font-weight, background, border-radius |
| `.selo--ok` (linha 84) | Seletor | Cores e fundo. | color |
| `.selo--alerta` (linha 88) | Seletor | Cores e fundo. | color |
| `.trilha` (linha 92) | Seletor | Layout Flexbox; Espaçamento e dimensões. | display, gap, height |
| `.trilha__segmento` (linha 100) | Seletor | Cores e fundo; Espaçamento e dimensões; Bordas e sombras; Animações e transições. | flex, min-width, background, border, border-radius, transition |
| `.trilha__segmento--feito` (linha 109) | Seletor | Cores e fundo. | background, border-color |
| `.trilha__segmento--atual` (linha 114) | Seletor | Cores e fundo. | border-color |
| `.trilha__texto` (linha 118) | Seletor | Cores e fundo; Tipografia. | color, font-size, font-variant-numeric |
| `.trilha--entrada .trilha__segmento--feito` (linha 124) | Seletor | Animações e transições. | transform-origin, animation, animation-delay |
| `@keyframes trilha-grifar` (linha 130) | Animação | Definição de animação quadro a quadro (@keyframes trilha-grifar). | transform |

---

## Arquivo: `css\components\modal.css`

**Resumo do conteúdo:** 11 blocos de estilo | 0 variáveis | 0 importações.

### Seletores e Regras

| Seletor / Regra | Tipo | O que estiliza | Propriedades principais |
|---|---|---|---|
| `.modal` (linha 1) | Seletor | Cores e fundo; Espaçamento e dimensões; Bordas e sombras. | width, max-height, padding, overflow, color, background, border, border-radius (+1) |
| `.modal[open]` (linha 12) | Seletor | Layout Flexbox; Animações e transições. | display, flex-direction, animation |
| `.modal::backdrop` (linha 18) | Pseudo-classe/elemento | Cores e fundo. | background |
| `body:has(.modal[open])` (linha 22) | Seletor | Estilização visual geral. | overflow |
| `@keyframes modal-entrar` (linha 26) | Animação | Definição de animação quadro a quadro (@keyframes modal-entrar). | opacity, transform |
| `.modal__cabeca` (linha 33) | Seletor | Layout Flexbox; Espaçamento e dimensões. | display, align-items, justify-content, gap, padding, border-bottom |
| `.modal__corpo` (linha 44) | Seletor | Layout Flexbox; Espaçamento e dimensões. | flex, display, flex-direction, gap, padding, overflow-y |
| `.modal__rodape` (linha 53) | Seletor | Layout Flexbox; Espaçamento e dimensões. | display, flex-wrap, justify-content, gap, padding, border-top |
| `.modal--cheio` (linha 62) | Seletor | Espaçamento e dimensões; Bordas e sombras. | width, max-width, height, max-height, border, border-radius |
| `.modal__colunas` (linha 73) | Seletor | Layout Grid; Espaçamento e dimensões. | display, gap, align-items |
| `@media (min-width: 48rem)` (linha 79) | Media Query | Regra responsiva / condição de mídia (@media (min-width: 48rem)). | grid-template-columns, padding |

---

## Arquivo: `css\global.css`

**Resumo do conteúdo:** 0 blocos de estilo | 0 variáveis | 8 importações.

### Importações (`@import`)

- `url("base/tokens.css")`
- `url("base/base.css")`
- `url("layout/navegacao.css")`
- `url("components/botoes.css")`
- `url("components/formularios.css")`
- `url("components/modal.css")`
- `url("components/listas.css")`
- `url("components/avisos.css")`

Nenhuma regra ou seletor CSS identificado neste arquivo.

---

## Arquivo: `css\layout\navegacao.css`

**Resumo do conteúdo:** 10 blocos de estilo | 0 variáveis | 0 importações.

### Seletores e Regras

| Seletor / Regra | Tipo | O que estiliza | Propriedades principais |
|---|---|---|---|
| `.nav` (linha 1) | Seletor | Posicionamento (fixed); Cores e fundo; Espaçamento e dimensões. | position, inset, z-index, height, padding-bottom, background, border-top |
| `.nav__lista` (linha 10) | Seletor | Layout Flexbox; Espaçamento e dimensões. | display, height, margin, padding, list-style |
| `.nav__lista > li` (linha 18) | Seletor | Estilização visual geral. | flex |
| `body:has(.nav)` (linha 22) | Seletor | Estilização visual geral. | padding-bottom |
| `.nav__item` (linha 26) | Seletor | Layout Flexbox; Cores e fundo; Tipografia; Espaçamento e dimensões; Animações e transições. | display, flex-direction, align-items, justify-content, gap, height, padding, color (+3) |
| `.nav__item svg` (linha 42) | Seletor | Espaçamento e dimensões. | width, height |
| `.nav__item:hover` (linha 47) | Pseudo-classe/elemento | Cores e fundo. | color, background |
| `.nav__item[aria-current="page"]` (linha 52) | Seletor | Cores e fundo; Tipografia. | color, font-weight, background |
| `.nav__rotulo` (linha 58) | Seletor | Tipografia; Espaçamento e dimensões. | line-height |
| `@media (min-width: 48rem)` (linha 62) | Media Query | Regra responsiva / condição de mídia (@media (min-width: 48rem)). | inset, width, height, padding, border-top, border-right, flex-direction, gap (+6) |

---

## Arquivo: `css\mapa.css`

**Resumo do conteúdo:** 17 blocos de estilo | 0 variáveis | 0 importações.

### Seletores e Regras

| Seletor / Regra | Tipo | O que estiliza | Propriedades principais |
|---|---|---|---|
| `.mapa` (linha 1) | Seletor | Espaçamento e dimensões. | max-width, margin-inline, padding |
| `.mapa__cabeca, .mapa__filtros, .mapa__acoes` (linha 5) | Seletor | Layout Flexbox; Espaçamento e dimensões. | display, flex-wrap, align-items, gap |
| `.mapa__cabeca` (linha 14) | Seletor | Estilização visual geral. | margin-block-end |
| `.mapa__titulo` (linha 16) | Seletor | Espaçamento e dimensões. | flex, min-width, margin |
| `.mapa__formato[hidden]` (linha 22) | Seletor | Estilização visual geral. | display |
| `.mapa__fonte` (linha 24) | Seletor | Cores e fundo; Tipografia; Espaçamento e dimensões. | flex-basis, margin, color, font-size |
| `.mapa__filtros` (linha 31) | Seletor | Estilização visual geral. | margin-block-end |
| `.mapa__lista` (linha 33) | Seletor | Layout Flexbox; Espaçamento e dimensões. | display, flex-direction, gap |
| `.mapa__materia` (linha 39) | Seletor | Cores e fundo; Espaçamento e dimensões; Bordas e sombras. | padding, background, border, border-radius |
| `.mapa__resumo` (linha 46) | Seletor | Estilização visual geral. | cursor, overflow-wrap |
| `.mapa__nome` (linha 51) | Seletor | Tipografia. | display, font-size |
| `.mapa__progresso` (linha 56) | Seletor | Layout Flexbox; Espaçamento e dimensões. | display, flex-direction, gap, margin-block-start |
| `.mapa__acoes` (linha 63) | Seletor | Estilização visual geral. | margin-block |
| `.mapa__materia .linha` (linha 65) | Seletor | Estilização visual geral. | grid-template-columns, border-left |
| `.mapa__materia .linha--atual` (linha 70) | Seletor | Cores e fundo. | border-left-color |
| `.mapa__materia .linha__acoes` (linha 72) | Seletor | Estilização visual geral. | flex-wrap |
| `.mapa__topicos` (linha 74) | Seletor | Cores e fundo; Tipografia; Espaçamento e dimensões. | margin, padding-inline-start, color, font-size, overflow-wrap |

---

## Arquivo: `css\pages\home.css`

**Resumo do conteúdo:** 18 blocos de estilo | 0 variáveis | 0 importações.

### Seletores e Regras

| Seletor / Regra | Tipo | O que estiliza | Propriedades principais |
|---|---|---|---|
| `.home` (linha 1) | Seletor | Tipografia; Espaçamento e dimensões. | max-width, margin-inline, padding, text-align |
| `.home__cabeca` (linha 7) | Seletor | Layout Flexbox; Espaçamento e dimensões. | display, flex-wrap, align-items, gap, margin-block-end |
| `.home__titulo` (linha 15) | Seletor | Tipografia; Espaçamento e dimensões. | flex, margin, font-size, line-height |
| `.home__fonte` (linha 22) | Seletor | Cores e fundo; Tipografia; Espaçamento e dimensões. | flex-basis, margin, font-size, color |
| `.continuar` (linha 29) | Seletor | Cores e fundo; Espaçamento e dimensões; Bordas e sombras; Animações e transições. | padding, background, border, border-radius, animation |
| `.continuar__rotulo` (linha 38) | Seletor | Tipografia; Espaçamento e dimensões; Animações e transições. | margin, font-size, letter-spacing, text-transform |
| `.continuar__materia` (linha 45) | Seletor | Tipografia; Espaçamento e dimensões. | margin, font-size, line-height |
| `.continuar__modulo` (linha 51) | Seletor | Espaçamento e dimensões. | margin |
| `.continuar__trilha` (linha 55) | Seletor | Layout Flexbox; Espaçamento e dimensões. | display, gap, margin, padding, list-style |
| `.continuar__seg` (linha 64) | Seletor | Cores e fundo; Espaçamento e dimensões; Bordas e sombras. | flex, max-width, height, border-radius, background |
| `.continuar__seg--feito` (linha 72) | Seletor | Cores e fundo. | background |
| `.continuar__seg--atual` (linha 76) | Seletor | Bordas e sombras. | outline, outline-offset |
| `.continuar__progresso` (linha 81) | Seletor | Tipografia; Espaçamento e dimensões. | margin, font-size |
| `.continuar__vazio-acao` (linha 86) | Seletor | Estilização visual geral. | margin-block-start |
| `.atalhos` (linha 90) | Seletor | Layout Flexbox; Espaçamento e dimensões. | display, flex-wrap, gap, margin-block-start |
| `@media (max-width: 47.99rem)` (linha 97) | Media Query | Regra responsiva / condição de mídia (@media (max-width: 47.99rem)). | padding-block-end |
| `@keyframes home-entrar` (linha 104) | Animação | Definição de animação quadro a quadro (@keyframes home-entrar). | opacity, transform |
| `@media (prefers-reduced-motion: reduce)` (linha 111) | Media Query | Regra responsiva / condição de mídia (@media (prefers-reduced-motion: reduce)). | animation |

---

## Arquivo: `css\pages\ler.css`

**Resumo do conteúdo:** 19 blocos de estilo | 0 variáveis | 0 importações.

### Seletores e Regras

| Seletor / Regra | Tipo | O que estiliza | Propriedades principais |
|---|---|---|---|
| `.ler` (linha 1) | Seletor | Espaçamento e dimensões. | max-width, margin-inline, padding |
| `.ler__cabeca, .leitor__cabeca, .leitor__paginas` (linha 5) | Seletor | Layout Flexbox; Espaçamento e dimensões. | display, flex-wrap, align-items, gap, margin-block-end |
| `.ler__titulo` (linha 15) | Seletor | Espaçamento e dimensões. | flex, margin |
| `.ler__lista` (linha 17) | Seletor | Estilização visual geral. | margin-block-start |
| `.ler__lista .linha` (linha 19) | Seletor | Estilização visual geral. | grid-template-columns |
| `.ler__lista .linha__acoes` (linha 20) | Seletor | Estilização visual geral. | flex-wrap |
| `.leitor__titulo` (linha 21) | Seletor | Tipografia; Espaçamento e dimensões. | flex, order, margin, font-size, overflow-wrap |
| `.leitor__paginas` (linha 29) | Seletor | Estilização visual geral. | justify-content |
| `.leitor__paginas input` (linha 31) | Seletor | Espaçamento e dimensões. | width, min-height |
| `.leitor__aviso` (linha 32) | Seletor | Cores e fundo; Tipografia. | color, text-align |
| `.leitor__folha` (linha 33) | Seletor | Estilização visual geral. | overflow |
| `.leitor__folha canvas` (linha 34) | Seletor | Cores e fundo; Espaçamento e dimensões. | display, max-width, margin-inline, background |
| `.leitor__sumario` (linha 35) | Seletor | Estilização visual geral. | margin-block-end |
| `.leitor__sumario ul` (linha 36) | Seletor | Espaçamento e dimensões. | padding, list-style |
| `.leitor__texto` (linha 37) | Seletor | Espaçamento e dimensões. | max-width, margin-inline, overflow-wrap |
| `.leitor__texto pre` (linha 43) | Seletor | Estilização visual geral. | overflow-x |
| `.leitor__texto table` (linha 45) | Seletor | Estilização visual geral. | display, overflow-x |
| `.leitor__texto :is(th, td)` (linha 46) | Seletor | Espaçamento e dimensões; Bordas e sombras. | padding, border |
| `.leitor__texto blockquote` (linha 47) | Seletor | Estilização visual geral. | margin-inline, padding-inline-start, border-left |

---

## Arquivo: `css\pages\mapa.css`

**Resumo do conteúdo:** 16 blocos de estilo | 0 variáveis | 0 importações.

### Seletores e Regras

| Seletor / Regra | Tipo | O que estiliza | Propriedades principais |
|---|---|---|---|
| `.mapa` (linha 1) | Seletor | Espaçamento e dimensões. | max-width, margin-inline, padding |
| `.mapa__cabeca, .mapa__filtros, .mapa__acoes` (linha 5) | Seletor | Layout Flexbox; Espaçamento e dimensões. | display, flex-wrap, align-items, gap |
| `.mapa__cabeca` (linha 14) | Seletor | Estilização visual geral. | margin-block-end |
| `.mapa__titulo` (linha 16) | Seletor | Espaçamento e dimensões. | flex, min-width, margin |
| `.mapa__fonte` (linha 22) | Seletor | Cores e fundo; Tipografia; Espaçamento e dimensões. | flex-basis, margin, color, font-size |
| `.mapa__filtros` (linha 29) | Seletor | Estilização visual geral. | margin-block-end |
| `.mapa__lista` (linha 31) | Seletor | Layout Flexbox; Espaçamento e dimensões. | display, flex-direction, gap |
| `.mapa__materia` (linha 37) | Seletor | Cores e fundo; Espaçamento e dimensões; Bordas e sombras. | padding, background, border, border-radius |
| `.mapa__resumo` (linha 44) | Seletor | Estilização visual geral. | cursor, overflow-wrap |
| `.mapa__nome` (linha 49) | Seletor | Tipografia. | display, font-size |
| `.mapa__progresso` (linha 54) | Seletor | Layout Flexbox; Espaçamento e dimensões. | display, flex-direction, gap, margin-block-start |
| `.mapa__acoes` (linha 61) | Seletor | Estilização visual geral. | margin-block |
| `.mapa__materia .linha` (linha 63) | Seletor | Estilização visual geral. | grid-template-columns, border-left |
| `.mapa__materia .linha--atual` (linha 68) | Seletor | Cores e fundo. | border-left-color |
| `.mapa__materia .linha__acoes` (linha 70) | Seletor | Estilização visual geral. | flex-wrap |
| `.mapa__topicos` (linha 72) | Seletor | Cores e fundo; Tipografia; Espaçamento e dimensões. | margin, padding-inline-start, color, font-size, overflow-wrap |

---

## Arquivo: `css\pages\prompts.css`

**Resumo do conteúdo:** 11 blocos de estilo | 0 variáveis | 0 importações.

### Seletores e Regras

| Seletor / Regra | Tipo | O que estiliza | Propriedades principais |
|---|---|---|---|
| `.prompts` (linha 1) | Seletor | Espaçamento e dimensões. | max-width, margin-inline, padding |
| `.prompts__cabeca, .prompts__acoes` (linha 5) | Seletor | Layout Flexbox; Espaçamento e dimensões. | display, flex-wrap, align-items, gap |
| `.prompts__titulo` (linha 13) | Seletor | Espaçamento e dimensões. | flex, margin |
| `.prompts__painel` (linha 15) | Seletor | Layout Flexbox; Cores e fundo; Espaçamento e dimensões; Bordas e sombras. | display, flex-direction, align-items, gap, margin-block-start, padding, background, border (+1) |
| `.prompts__painel > .btn` (linha 27) | Seletor | Estilização visual geral. | align-self |
| `.prompts__painel textarea` (linha 29) | Seletor | Tipografia. | font-family |
| `.prompts .campo[hidden]` (linha 30) | Seletor | Estilização visual geral. | display |
| `.prompts__variaveis` (linha 31) | Seletor | Estilização visual geral. | overflow-wrap |
| `.prompts__variaveis dd` (linha 33) | Seletor | Cores e fundo; Espaçamento e dimensões. | margin, color |
| `.prompts__problemas` (linha 34) | Seletor | Cores e fundo; Espaçamento e dimensões. | margin, padding-inline-start, color |
| `.prompts__problemas:empty` (linha 40) | Seletor | Estilização visual geral. | display |

---

## Resumo da análise

- Arquivos CSS analisados: **14**
- Seletores e regras mapeados: **200**
- Variáveis CSS identificadas: **49**

## Observações

- A análise é estática e ignora comentários de bloco `/* ... */`.
- Os resumos identificam padrões comuns de layout (Flexbox, Grid), tipografia, cores, espaçamento e animações.
- Blocos aninhados (como regras dentro de `@media`) são contabilizados no escopo principal da regra.

Nenhum arquivo-fonte foi modificado.
