# Contexto para IA

## Estrutura
- `index.html`: marcação, sprite de ícones SVG e diálogos
- `js/config.js`: nomes das colunas e listas suspensas
- `js/api.js`: comunicação com o Apps Script
- `js/ui.js`: renderização
- `js/app.js`: estado, filtros e eventos
- `js/zip.js`, `js/epub.js`: leitura de EPUB sem dependências (ZIP via `DecompressionStream`, OPF, sumário nav/ncx, limpeza do HTML)
- `js/biblioteca.js`: livros salvos no IndexedDB (`livros`: metadados e posição; `arquivos`: o blob)
- `js/leitor.js`: tela do leitor (biblioteca, leitura, sumário, tema, tamanho da letra, posição)

## CSS modular
`index.html` carrega apenas `css/main.css`, que importa os módulos abaixo nesta ordem.

Base
- `css/base/tokens.css`: variáveis (cores, prioridades, fontes, espaçamento, raios, sombras) e tema escuro via `prefers-color-scheme`
- `css/base/reset.css`: reset, `[hidden]`, foco, bloqueio de rolagem com diálogo aberto e `prefers-reduced-motion`
- `css/base/typography.css`: fonte base e títulos

Layout
- `css/layout/page.css`: fundo de caderno pautado e `.container`
- `css/layout/header.css`: cabeçalho, marca e ações (no celular o botão principal ocupa a linha toda)

Componentes
- `css/components/icons.css`: `.sprite` e `.icone`
- `css/components/buttons.css`: botões e variações `.primario`, `.perigo`, `.btn-icone`, `.pequeno`
- `css/components/forms.css`: `.campo`, `.rotulo`, inputs, selects, textarea, checkbox `.check`, `.dica`
- `css/components/badges.css`: `.selo`, `.selo--ativo`, `.chip`, `.chip--prioridade`
- `css/components/alert.css`: `.aviso`, `.mensagem`, `.erro`, `.nota` e estados por `data-tipo` (`erro`, `sucesso`)
- `css/components/progress.css`: `.progresso` (elemento `progress`)
- `css/components/accordion.css`: `.painel` (elemento `details`)
- `css/components/dialog.css`: estrutura comum dos diálogos (`.dialogo`, `__topo`, `__corpo`, `__rodape`)

Seções
- `css/sections/resumo.css`: cartões de resumo (`.stat`)
- `css/sections/filtros.css`: busca e filtros
- `css/sections/lista.css`: cartões de matéria (`.cartao`)
- `css/sections/modal-materia.css`: formulário da matéria, botão grande de gerar aula (`.gerar`) e cartões de módulo (`.modulo`)
- `css/sections/modal-importar.css`: passos numerados da importação (`.passos`, `.passo`)
- `css/sections/leitor.css`: tela cheia do leitor (`.leitor`), temas `data-tema`, biblioteca (`.livro`), sumário e barras

A modal de configuração usa apenas `dialog.css`, `forms.css` e `alert.css`.

### Regras de CSS
- Cores, espaçamentos, raios, fontes e sombras vêm das variáveis de `tokens.css`; não usar valores soltos.
- Estilo reutilizável vai em `components/`; estilo de uma área ou modal vai em `sections/`. Todo arquivo novo precisa de `@import` em `css/main.css`.
- Mobile first. Pontos de quebra: `40rem` (celular para tablet) e `56rem` (filtros em uma linha). Abaixo de `40rem` os diálogos viram bottom sheet.
- Estrutura do diálogo: `dialog.dialogo > form.dialogo__form > header.dialogo__topo + .dialogo__corpo + footer.dialogo__rodape`. Botões de fechar usam `data-fechar`.
- Ícones: adicionar um `<symbol id="i-nome">` ao sprite do `index.html` e usar `<svg class="icone"><use href="#i-nome"/></svg>`.
- Estados vindos do JS: `.cartao[data-prioridade]` (Alta, Média, Baixa), `.cartao[data-completo]`, `#aviso[data-tipo]` e `#msgImportar[data-tipo]`.
- Um módulo marcado como concluído é estilizado por `.modulo:has(.check input:checked)`.
- Botões ocultos usam o atributo `hidden`; o reset garante `display: none` mesmo com `display` definido no CSS.

## Contrato da API
POST com corpo JSON em `text/plain`: `{ token, action, materia?, dados?, modulos? }`.
Resposta: `{ ok, data }` ou `{ ok: false, error }`.
Actions: listar, obter, resumo, criar, atualizar, modulos, remover.
O front usa listar, criar, atualizar e remover.

## Planilha
Colunas: Matéria (chave), Prova, Prioridade, Status, Tópico atual (número de 1 a 18), MÓDULO 1 a 18, CONCLUÍDO 1 a 18 (true/false).
- Prova: ENEM, Ambos, Concurso
- Prioridade: Alta, Média, Baixa
- Status: Não iniciado, Estudando

## Regras
- Scripts clássicos (sem módulos ES), para funcionar abrindo o arquivo direto.
- Nunca colocar o token no código.
- Mudou uma coluna ou opção: atualizar `js/config.js` e o script.

## Importação
- `js/prompt.js`: texto do prompt
- `js/parser.js`: separa módulos e monta as colunas
- `js/importar.js`: modal e gravação
- Tópico atual = primeiro módulo importado (se vazio); Prova = derivada de "Onde cai"; matéria nova: Prioridade Média e Status Não iniciado.
- `montarPromptAula(materia, numero, modulo)` (js/prompt.js): prompt que pede a aula do módulo inteira em um arquivo .epub. É usado pelo botão grande `.gerar__botao` (`UI.gerarAula` em `js/ui.js`), não há mais botão por módulo.

## Formulário da matéria
- Só os módulos preenchidos são renderizados (`UI.formulario`). "Adicionar módulo" cria o menor número livre, na ordem. Módulos não renderizados não são enviados na gravação, então a planilha os mantém como estão.
- O módulo da aula é o "Tópico atual" se tiver conteúdo; senão, o primeiro módulo pendente com conteúdo. "Tópico atual" só lista os módulos exibidos.

## Leitor de EPUB
- `Epub.abrir(buffer)` devolve `{ titulo, autor, total, sumario, capitulo(i) }`. `capitulo(i)` retorna HTML sem script, estilo, `on*`, iframes nem recursos externos; imagens viram data URI e links internos recebem `data-epub-caminho` e `data-epub-fragmento`.
- O capítulo é exibido em `iframe#quadro` com `sandbox="allow-same-origin"` (sem scripts). O CSS do texto é montado em `Leitor.css()` a partir dos tokens do tema atual de `.leitor`; ao criar um token novo usado no texto, inclua-o ali e nos três temas de `leitor.css`.
- Preferências (tamanho, tema) ficam em `localStorage` (`planoEstudos.leitor`). Posição de leitura fica no IndexedDB.
- `Leitor.salvarPosicao` lê o estado antes de qualquer `await`; mantenha assim para não gravar a posição de outro livro.
