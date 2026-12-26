# Contexto do Projeto — Plano de Estudos

> **Base da análise:** ZIP `prompts.zip` (arquivo anexado `68319965-prompts.zip`), extraído em 15/12/2026. O ZIP **não tem pasta-raiz envolvente**: a raiz real do projeto é o próprio conteúdo extraído (`index.html` fica no topo).
> **Escopo:** análise estática de todos os 43 arquivos do ZIP (51 entradas, contando 8 diretórios). Nenhum arquivo-fonte foi alterado.
> **Validações executadas:** (a) `node --check` em todos os 14 arquivos `.js` (apenas sintaxe, todos OK); (b) parse dos 3 JSON de `prompts/` (OK); (c) execução em Node, com texto sintético, de `separarModulos` e `montarDados` (para confirmar o comportamento descrito nas seções 7 e 12); (d) cruzamento automático de IDs/classes entre HTML, JS e CSS. **Nenhum teste de navegador, de integração com o Apps Script ou de validação EPUB foi executado.**
> **Aviso:** este documento reflete o código no momento da análise. Se o código mudou, confira o fonte antes de confiar neste texto.

---

## 1. Identificação do projeto

- **Nome:** Plano de Estudos (`<title>` de `index.html`; `prompts.html` usa "Prompts de IA · Plano de Estudos").
- **Objetivo (comprovado pelo código):** aplicação web estática para quem estuda para **ENEM e concursos**. Permite:
  1. cadastrar matérias com até 18 "módulos" de texto, marcar módulos como concluídos e indicar o "tópico atual";
  2. gerar (copiando para a área de transferência) um **prompt** que pede a uma IA externa um mapa de tópicos, e **importar** a resposta colada, separando por `MÓDULO N`;
  3. gerar o prompt que pede a uma IA o conteúdo de um módulo **como arquivo EPUB** (o app só copia o prompt; não chama IA nem gera EPUB);
  4. **ler EPUBs** no próprio navegador (biblioteca local em IndexedDB, sumário, temas, tamanho de fonte, posição de leitura);
  5. **grifos, marcadores e notas** em EPUBs, gravados dentro do próprio EPUB (`META-INF/anotacoes.json` + `<mark>` no XHTML) e sincronizados via Google Drive;
  6. **gerenciar os prompts** (`prompts.html`): ver, editar, duplicar, exportar/importar.
- **Tecnologias:** HTML5, CSS3 (variáveis CSS, `@import`, `color-mix`, `:has`, `<dialog>`), JavaScript "vanilla" em **scripts clássicos** (sem módulos ES, sem framework, sem bundler, sem `package.json`). APIs de navegador: `fetch`, `localStorage`, IndexedDB, File/Blob, `DecompressionStream('deflate-raw')`, `DOMParser`, `XMLSerializer`, `crypto.randomUUID`, Clipboard API (com fallback `execCommand`), `iframe[srcdoc]`, drag-and-drop. Fontes externas do Google Fonts (Bricolage Grotesque, Source Sans 3).
- **Backend:** **não está no ZIP.** O cliente fala com um *app da Web do Google Apps Script* (URL + token configurados pelo usuário) que, pelo que o cliente envia, manipula uma planilha Google Sheets e arquivos EPUB no Google Drive. Todo o contrato do servidor é **inferido do cliente** (ver seção 9).
- **Estado geral:** frontend funcional e coeso, sem testes, sem README técnico, sem build. Não há evidência de funcionalidades "pela metade" no código; há inconsistências menores listadas na seção 12.

---

## 2. Instruções para a próxima IA

1. **Leia este documento antes de qualquer coisa.** Use-o como **mapa inicial**, nunca como substituto do código-fonte.
2. **Não releia nem peça todos os arquivos.** Use a seção 13 (mapa de tarefas) para descobrir os poucos arquivos relevantes.
3. Peça ao usuário **somente** os arquivos necessários que ainda não estejam na conversa. Se, durante a análise, surgir nova dependência, peça o arquivo adicional e explique em uma frase por quê.
4. **Confira o conteúdo-fonte** dos arquivos envolvidos antes de editar. Nomes de arquivos e descrições deste documento não bastam.
5. Antes de editar, verifique: chamadas e **globais compartilhadas** (não há `import`; a ordem dos `<script>` em `index.html` é o "sistema de módulos"), **IDs do HTML** usados por `$('id')`, chaves de `localStorage`/IndexedDB, formato dos dados, efeitos colaterais.
6. **Preserve** funcionalidades não relacionadas ao pedido. Alterações cirúrgicas, sem refatorar o que não foi pedido. Siga as convenções existentes (nomes em português, objetos globais `Api`/`UI`/`Leitor`/…, `el()` para criar DOM sem `innerHTML` com dados externos).
7. **Não invente** endpoints, regras do Apps Script, colunas ou comportamentos. O código `.gs` não está disponível: se a tarefa depender dele, peça-o ao usuário.
8. Havendo ambiguidade que impeça implementação segura, **faça uma pergunta objetiva** antes de seguir.
9. **Não declare testes executados** se não os executou. Registre exatamente o que foi validado.
10. Depois de alterar o projeto, **atualize este documento** (seções afetadas + seção 15) para refletir o estado real do código.
11. Ao concluir, **gere obrigatoriamente o ZIP** só com os arquivos criados/alterados, preservando caminhos relativos, com o nome `[NOME_DO_PROJETO]_Arquivos atualizados.zip` (ex.: `Plano de Estudos_Arquivos atualizados.zip`). Não inclua o projeto inteiro, caches nem temporários. Verifique que o ZIP existe antes de dizer que o gerou.
12. **Atenção — duas versões deste arquivo:** existe também `docs/Contexto_do_Projeto.md`, uma versão **anterior** deste contexto (escrita para um ZIP de 37 arquivos, com `README.md` e `.gitignore` na raiz, que **não existem** neste ZIP). **Este arquivo da raiz prevalece.** Ao atualizar, mantenha só uma versão coerente (pergunte ao usuário se a cópia em `docs/` deve ser removida ou substituída).

---

## 3. Visão geral da arquitetura

Aplicação **estática, de quatro páginas** (`index.html`, `prompts.html`, `Livros.html` e `Leitor.html`), todas com o mesmo menu lateral (`js/menu.js` + `css/layout/menu.css`), sem servidor próprio. O "backend" é um Google Apps Script externo. Persistência em três lugares:

| Onde | O quê |
|---|---|
| Google Sheets (via Apps Script) | Matérias, módulos, conclusão, prova/prioridade/status |
| Google Drive (via Apps Script) | EPUBs (e, dentro deles, as anotações) |
| Navegador (`localStorage`, IndexedDB) | Config da API (URL+token), preferências do leitor, prompts personalizados, biblioteca local de EPUBs com posição e anotações |

### 3.1 Dependências entre scripts (confirmadas pelo código)

```mermaid
flowchart TD
  CFG[config.js<br/>CAMPOS, ENUMS, marcado] --> UI[ui.js]
  CFG --> APP[app.js]
  CFG --> PAR[parser.js]
  CFG --> IMP[importar.js]
  API[api.js<br/>Api] --> APP
  API --> IMP
  API --> LEI[leitor.js]
  API --> NOT[notas.js]
  UI --> APP
  UI --> LEI
  PRM[prompt.js<br/>montarPrompt, montarPromptAula, copiarTexto] --> UI
  PRM --> IMP
  PAR --> IMP
  APP -. "globais materias / carregar" .-> IMP
  ZIP[zip.js<br/>Zip] --> EPUB[epub.js<br/>Epub]
  ZIP --> ANOT[anotacoes.js<br/>Anot]
  ANOT --> EPUB
  EPUB --> LEI
  EPUB --> NOT
  BIB[biblioteca.js<br/>Biblioteca] --> LEI
  BIB --> NOT
  ANOT --> LEI
  ANOT --> NOT
  LEI <--> NOT
  PRJ[prompts/*.json] --> PRM
  PRJ --> GER[gerenciador-prompts.js<br/>só em prompts.html]
```

Observação: `ui.js` declara `$`, `el`, `opcoes`, `campo`, `icone`, `tituloModulo` e `UI`, usados por **todos** os outros scripts de `index.html`. `gerenciador-prompts.js` é uma IIFE independente (redefine `$` localmente) e só é carregado por `prompts.html`.

### 3.2 Inicialização de `index.html`

`<script>` no fim do `body`, **nesta ordem** (a ordem é obrigatória porque são scripts clássicos com globais): `config.js` → `api.js` → `ui.js` → `app.js` → `prompt.js` → `parser.js` → `importar.js` → `menu.js`.

Efeitos na carga:
- `app.js` (fim): `UI.montarFiltros()`; se `Api.config().url` existe → `carregar()`, senão → `configurar()` (abre `#dlgConfig`).
- `importar.js`: liga handlers (`btnImportar`, `btnCopiar`, `formImportar.onsubmit`).

`prompts.html` carrega `css/main.css` + `css/sections/prompts.css` e apenas `js/gerenciador-prompts.js`.

### 3.2.1 Inicialização das demais páginas (15/12/2026)

- `prompts.html`: `css/main.css` + `css/sections/prompts.css`; scripts `gerenciador-prompts.js` → `menu.js`.
- `Livros.html`: `config.js` → `api.js` → `ui.js` → `zip.js` → `epub.js` → `biblioteca.js` → `anotacoes.js` → `notas.js` → `livros.js` → `menu.js`. `livros.js` chama `Livros.iniciar()` no fim: liga botões/diálogo de configuração/arrastar-e-soltar, desenha a lista, sincroniza o Drive em silêncio e chama `Notas.retomar()`. `notas.js` é carregado só para `Notas.retomar` (envia ao Drive anotações pendentes); seus botões de tela só são ligados se `#btnMarcar` existir.
- `Leitor.html`: `config.js` → `api.js` → `ui.js` → `zip.js` → `epub.js` → `biblioteca.js` → `anotacoes.js` → `leitor.js` → `notas.js` → `menu.js`. `Leitor.iniciar()` roda em `DOMContentLoaded` (para `notas.js` já existir) e abre o livro de `?id=` ou, sem parâmetro, o último lido (`Biblioteca.listar()[0]`).
- **Menu (todas as páginas):** `<script>` inline no `<head>` lê `localStorage['planoEstudos.menu']` e põe a classe `menu-recolhido` em `<html>` (evita piscar). `menu.js`: em tela larga (≥ 56rem) `#btnMenuFechar` recolhe/`#btnMenu` reabre (estado gravado); em tela estreita o menu é uma gaveta (`.menu--aberto`, `#menuFundo`, Esc fecha e chama `preventDefault`).

### 3.3 Fluxo principal — matérias

```mermaid
flowchart TD
  A[Abrir index.html] --> B{Api.config.url?}
  B -- não --> C[dlgConfig: URL + token] --> D[localStorage planoEstudos.api] --> E
  B -- sim --> E[carregar: Api.listar]
  E --> F[materias em memória → UI.resumo + filtrar → UI.lista]
  F --> G[Clique no cartão → abrir → UI.formulario]
  G --> H[submit: valida nome vazio/duplicado]
  H --> I[Api.criar ou Api.atualizar] --> E
  G --> J[Excluir: confirm → Api.remover] --> E
```

### 3.4 Fluxo de importação de mapa

1. `btnImportar` → `#dlgImportar` (datalist com as matérias existentes).
2. `btnCopiar` → `montarPrompt(materia)` (carrega prompt `mapa-estudos`) → clipboard (fallback: coloca o prompt no textarea de resposta).
3. Usuário cola a resposta da IA. `submit` → `Api.listar()` (atualiza `materias`) → `preparar()` → `confirm()` → `Api.criar`/`Api.atualizar` → `carregar()`.
4. `preparar()` usa `separarModulos` + `montarDados` (seção 7).

### 3.5 Fluxo de leitura EPUB

> **Atualizado em 15/12/2026:** a biblioteca (local + Drive) está em `Livros.html` (`js/livros.js`); a leitura está em `Leitor.html?id=<id do livro>` (`js/leitor.js`). Os nomes `abrirDaBiblioteca`, `abrirDoDrive`, `abrirArquivo` agora são de `Livros`, que grava o livro no IndexedDB e **navega** para o leitor; `Leitor.abrirInicial` lê meta + arquivo do IndexedDB e chama `Leitor.comecar`. O diagrama abaixo continua válido como fluxo lógico.

```mermaid
flowchart TD
  A[Ler EPUB] --> B[Biblioteca local: IndexedDB]
  A --> C[Lista do Drive: Api.listarEpubs]
  B --> D[abrirDaBiblioteca / abrirArquivo]
  C --> E[abrirDoDrive: Api.baixarEpub base64]
  D --> F[Epub.abrir: Zip → container.xml → OPF → spine/sumário]
  E --> F
  F --> G[Leitor.comecar: Notas.abrir + irPara posição salva]
  G --> H[Epub.capitulo i: sanitiza HTML]
  H --> I[iframe#quadro.srcdoc = montarDocumento]
  I --> J[aoCarregar: links, scroll, Notas.ligar → pintar grifos]
```

### 3.6 Fluxo de anotações e Drive

> **15/12/2026:** `Notas.retomar()` agora roda ao abrir `Livros.html` (antes: ao voltar à biblioteca dentro do leitor).

```mermaid
flowchart TD
  A[Grifar / marcar / editar nota] --> B[Notas.mudar: itens em memória + Biblioteca.atualizar pendente:true]
  B --> C[agendar: 4 s] --> D[Notas.sincronizar id — fila serial]
  D --> E{meta.driveId?}
  E -- não --> X[fim: só local]
  E -- sim --> F[Api.baixarEpub] --> G[Anot.ler + Anot.mesclar com locais]
  G --> H{difere do remoto?}
  H -- sim --> I[Anot.gravar: novo ZIP] --> J[Api.atualizarEpub]
  H -- não --> K
  J --> K[Biblioteca.salvarArquivo + atualizar anotacoes/pendente]
```

Livros **locais** (sem `driveId`) só sincronizam depois de "Salvar no Drive" (`Notas.enviar`), que cria o arquivo no Drive e troca o registro local para `id = 'drive:<driveId>'`.

---

## 4. Estrutura de diretórios e arquivos

```text
(raiz do projeto)
├── Contexto_do_Projeto.md        ← este arquivo
├── index.html                    ← plano de estudos (matérias, importação de mapa, configuração da API)
├── prompts.html                  ← gerenciador de prompts
├── Livros.html                   ← lista de EPUBs (navegador + Google Drive), envio, configuração da API
├── Leitor.html                   ← leitura do EPUB (sumário, temas, grifos, notas)
├── docs/
│   ├── README.md                 ← como executar (servir por HTTP) + gerenciador de prompts
│   └── Contexto_do_Projeto.md    ← versão ANTERIOR deste contexto (ver seção 2, item 12)
├── prompts/
│   ├── manifest.json
│   ├── mapa-estudos.json
│   └── geracao-aulas.json
├── js/
│   ├── config.js  api.js  ui.js  app.js  prompt.js  parser.js  importar.js
│   ├── zip.js  epub.js  biblioteca.js  anotacoes.js  leitor.js  livros.js  notas.js  menu.js
│   └── gerenciador-prompts.js
└── css/
    ├── main.css                  ← folha ativa (só @import)
    ├── style.css                 ← NÃO referenciada por nenhum arquivo (órfã)
    ├── base/        reset.css  tokens.css  typography.css
    ├── layout/      header.css  page.css  menu.css
    ├── components/  accordion alert badges buttons dialog forms icons progress (.css)
    └── sections/    filtros leitor lista livros modal-importar modal-materia prompts resumo (.css)
```

> `js/menu.js` e `css/layout/menu.css` (menu lateral) **não constavam** na análise original de 43 arquivos; foram recebidos depois e passaram a ser documentados aqui. `js/livros.js`, `css/sections/livros.css`, `Livros.html` e `Leitor.html` foram criados em 15/12/2026. As contagens do inventário abaixo referem-se ao ZIP original.

**Inventário: 43 arquivos no ZIP recebido** (este `Contexto_do_Projeto.md` da raiz foi criado depois e não entra na contagem):

| Tipo | Qtde | Observação |
|---|---|---|
| HTML | 2 | `index.html`, `prompts.html` |
| JS | 14 | todos em `js/` |
| JSON | 3 | `prompts/` |
| CSS | 22 | `main.css`, `style.css`, 3 base, 2 layout, 8 components, 7 sections |
| Markdown | 2 | `docs/README.md`, `docs/Contexto_do_Projeto.md` (anterior) |
| **Total** | **43** | |

Não há: `package.json`, lockfile, `node_modules`, build, testes, imagens/binários, migrações, banco local, código do Apps Script (`.gs`), `.gitignore`, arquivos de deploy. Nada foi excluído da leitura por ser binário/vendorizado.

---

## 5. Descrição detalhada dos arquivos

### 5.1 HTML

#### `index.html` (256 linhas)
- Idioma `pt-BR`, `color-scheme: light dark`, preconnect + Google Fonts, `css/main.css`.
- **Sprite SVG** `<svg class="sprite">` com símbolos `#i-*` (livro, mais, fechar, busca, recarregar, ajustes, mapa, lapis, cadeado, varinha, epub, esquerda, direita, lista, lixeira, enviar, marcador). Usados por `<use href="#i-…">` e por `icone(nome)` em `ui.js`.
- **Menu lateral** `#menu` (+ `#menuFundo`, `#btnMenu` no cabeçalho): links para as 4 páginas (`aria-current="page"` na atual), botão `#btnMenuFechar` e, nesta página, as ações `btnImportar`, `btnConfig` e `btnRecarregar` (`.menu__item--fim`). Cabeçalho `.topo`: `btnMenu`, marca e `btnNova` ("Nova matéria").
- **Corpo:** `#resumo`, filtros (`#busca`, `#fProva`, `#fPrioridade`, `#fStatus`), `#aviso`, `#lista`.
- **Diálogos:** `#dlgMateria` (`#formMateria`, `#campos`, `#erroForm`, `#btnExcluir`, `#btnSalvar`, `#tituloForm`), `#dlgImportar` (`#formImportar`, input `materia` + `#listaMaterias`, `#btnCopiar`, textarea `resposta`, `#msgImportar`, `#btnGravar`), `#dlgConfig` (`#formConfig`: campos `url`, `token`).
- **Leitor:** removido de `index.html` em 15/12/2026; agora em `Leitor.html` (biblioteca em `Livros.html`).
- **IDs são contratos** com `$('id')`. Verificação automática: todo `$('id')`/`getElementById` dos JS existe no HTML (exceto `estilo-leitor`, criado dinamicamente dentro do iframe). `#estadoArmazenamento` (prompts.html) existe mas **não** é referenciado por JS.

#### `prompts.html` (33 linhas)
- Página do gerenciador. `body.pagina-prompts` (classe **sem regra CSS**). Carrega `main.css` e `prompts.css`.
- Elementos usados por `gerenciador-prompts.js`: `listaPrompts`, `btnNovo`, `btnExportar`, `btnImportar`, `arquivoImportar`, `tituloEditor`, `descricaoEditor`, `seloEstado`, `metadadosPrompt`, `nomePrompt`, `idPrompt` (disabled), `descPrompt`, `textoPrompt`, `contadorPrompt`, `mensagem`, `btnRestaurar`, `btnDuplicar`, `btnSalvar`.
- Texto de ajuda lista as variáveis `{{materia}}`, `{{numero}}`, `{{modulo}}` (omite `{{nome_arquivo}}`, que o código também substitui — ver seção 12).

#### `Livros.html`
- `body.pagina-livros`; mesmo sprite SVG (com `#i-livros`), menu lateral e cabeçalho `.topo` com `btnMenu` e as ações `btnSincronizarDrive`, `btnEnviarDrive`, `btnEscolherEpub`. Menu: `btnConfig` abre `#dlgConfig` (mesma URL+token de `index.html`).
- Corpo: `statusDrive`, `zonaSoltar`, `msgLivros`, `vazioLivros`, `listaLivros`; inputs file ocultos `arquivoEpub`, `arquivoEpubDrive`.

#### `Leitor.html`
- `body.pagina-leitor`; menu lateral + `section#leitor.leitor` ocupando a área ao lado do menu (não é mais `position: fixed`).
- Barra: `btnMenu`, `btnBiblioteca` (volta para `Livros.html`), `btnSumario`, `tituloLivro`/`tituloCapitulo`, `btnMarcar`, `btnNotas`, `btnFonteMenos/Mais`, `selTema`. Depois: `avisoLeitura`, `#leitorVazio`/`leitorVazioTexto` (sem livro), `#palcoLeitura` (`sumario`/`listaSumario`, `iframe#quadro sandbox="allow-same-origin"`, `painelNotas`), `barraGrifo`, `#rodapeLeitura` (`btnAnterior`, `progressoLeitura`, `textoProgresso`, `btnProximo`) e `#dlgNota`.

### 5.2 JavaScript

#### `js/config.js`
- `CAMPOS`: `materia='Matéria'`, `atual='Tópico atual'`, `concluidos=['CONCLUÍDO 1'..'CONCLUÍDO 18']`, `modulos=['MÓDULO 1'..'MÓDULO 18']`. **Nomes de colunas da planilha.**
- `ENUMS`: `Prova` (`ENEM`,`Ambos`,`Concurso`), `Prioridade` (`Alta`,`Média`,`Baixa`), `Status` (`Não iniciado`,`Estudando`).
- `marcado(v)`: `String(v).toLowerCase()==='true'`.
- Usado por: `ui.js`, `app.js`, `parser.js`, `importar.js`.

#### `js/api.js`
- `STORAGE_KEY='planoEstudos.api'`.
- `Api.config()` → `{url,token}` do `localStorage` (ou `{}` em erro); `Api.salvarConfig(cfg)`.
- `Api.chamar(action, extra)`: exige `url` e `token` (senão `Error('Configure a URL e o token da API.')`); `POST` com `Content-Type: text/plain;charset=utf-8` (evita preflight CORS do Apps Script) e corpo `JSON.stringify({token, action, ...extra})`; erro se `!res.ok`, se o corpo não for JSON, ou se `json.ok` falso (`throw new Error(json.error)`); retorna `json.data`.
- Atalhos: `listar()`, `criar(dados)`, `atualizar(materia,dados)`, `remover(materia)`, `listarEpubs()`, `enviarEpub(nome,mimeType,base64)`, `atualizarEpub(fileId,base64)`, `baixarEpub(fileId)`.

#### `js/ui.js`
- Utilitários globais: `$(id)`; `el(tag, props, ...filhos)` (cria nó com `Object.assign` + `append`; seguro contra injeção de HTML se usar `textContent`); `opcoes(select, valores, vazio)`; `campo(nome, controle)` (define `controle.name=nome` e envolve em `label.campo`); `icone(nome)` (SVG `<use href="#i-nome">`); `tituloModulo(texto)` (1ª linha sem prefixo `MÓDULO N —`).
- `UI.montarFiltros()`: popula `#fProva/#fPrioridade/#fStatus` com `ENUMS`.
- `UI.resumo(itens)`: 4 estatísticas — total, `Status==='Estudando'`, `Status==='Não iniciado'`, `Prioridade==='Alta'`.
- `UI.lista(itens, aoAbrir)` / `UI.cartao(item, aoAbrir)`: botão `.cartao` com título, selo de status, chips de prova e prioridade, `<progress>` (módulos com texto não vazio = total; checkboxes `marcado(...)` = feitos), "Tópico atual: módulo N". `data-prioridade` define a cor; `data-completo` quando `total && feitos===total`.
- `UI.seletorAtual(valor)`: select "Tópico atual".
- `UI.modulo(i, texto, concluido, aoEstudar)`: bloco com textarea (`name='MÓDULO i+1'`), checkbox `name='CONCLUÍDO i+1'` e botão "Estudar agora". **Ao marcar** "Concluído" no módulo que é o "Tópico atual", move o seletor para o próximo módulo preenchido e não concluído.
- `UI.gerarAula(alvo)`: botão grande que chama `montarPromptAula(materia, i+1, textoDoModulo)` e `copiarTexto`; fallback com textarea somente leitura; retorna `{bloco, atualizar}`.
- `UI.formulario(item)`: monta o formulário dinâmico (matéria, 3 selects, tópico atual, bloco gerar aula, painel `<details>` de módulos). Só os módulos **com texto** aparecem; "Adicionar módulo N" insere o próximo índice livre. `alvo()` escolhe o módulo da aula: tópico atual (se preenchido) → primeiro preenchido não concluído → primeiro preenchido → `-1`. `sincronizar()` reconstrói as opções do seletor e o botão de adicionar. Abre `#dlgMateria`.
- Depende de `CAMPOS`, `ENUMS`, `marcado`, `montarPromptAula`, `copiarTexto`.

#### `js/app.js`
- Globais: `materias` (lista da API), `atual` (registro em edição ou `null`).
- `avisar(texto,tipo)`; `filtrar()` (busca case-insensitive em `Matéria` + 18 módulos, filtros por igualdade exata combinados com AND; mensagem de vazio); `abrir(item)`; `carregar()` (`Api.listar` → `UI.resumo` + `filtrar`; erros em `#aviso`); `executar(acao)` (desabilita botões do form, executa, fecha `#dlgMateria`, `carregar()`; erro → `#erroForm`; `finally` reabilita).
- **Submit do formulário:** `Object.fromEntries(new FormData(form))`; sobrescreve `dados['CONCLUÍDO n']` com booleano para os checkboxes **existentes** no formulário; `trim` no nome; valida **nome vazio** e **duplicado** (comparação case-insensitive com todos os outros `materias`, comentário: "o script não valida nome duplicado ao renomear"); chama `Api.atualizar(nomeAntigo, dados)` ou `Api.criar(dados)`.
- `btnExcluir` → `confirm` → `Api.remover(nome)`.
- `configurar()` / submit de `#formConfig` → `Api.salvarConfig({url,token})` (trim) → `carregar()`.
- Fecha qualquer `<dialog>` por `[data-fechar]`; liga `btnNova/btnConfig/btnRecarregar` e `oninput` dos filtros.

#### `js/prompt.js`
- `PROMPTS_STORAGE_KEY='planoEstudos.prompts.v1'`, `PROMPTS_MANIFEST_URL='prompts/manifest.json'`; cache em memória `_promptsBasePromise/_promptsCache`.
- `lerOverridesPrompts()` (objeto `{id: promptCompleto}` do `localStorage`); `carregarPromptsBase()` (fetch do manifest + um fetch por prompt, `cache:'no-store'`; erros em português); `obterPrompt(id)` (override tem prioridade; erro se não existir); `preencherVariaveisPrompt(texto, valores)` (`{{chave}}` → valor; **tokens desconhecidos permanecem**); `slugPrompt(texto)`.
- `montarPrompt(materia)` → prompt `mapa-estudos` com `{{materia}}`. `montarPromptAula(materia, numero, modulo)` → prompt `geracao-aulas` com `{{materia}}`,`{{numero}}`,`{{modulo}}`,`{{nome_arquivo}}` = `modulo-<numero>-<slug>.epub`. Ambos `async`.
- `copiarTexto(texto)`: `navigator.clipboard.writeText`; fallback textarea + `execCommand('copy')`; retorna booleano.
- **Só os IDs `mapa-estudos` e `geracao-aulas` são consumidos pelo app.** Prompts criados/duplicados no gerenciador não são usados por nenhum fluxo.

#### `js/parser.js`
- `LIMITE_CELULA=50000` (comentário: limite do Google Sheets).
- `separarModulos(texto)` → `{N:{titulo,texto}}`. Cabeçalho (regex, case-insensitive): linha inteira `[#…] [**] MÓDULO N [**] [—|–|:|- título]`. Linha que começa (ignorando `# * dígitos . espaços`) com "verificação de cobertura" ou "continua no módulo" **encerra** a captura (`atualN=null`; linhas seguintes são ignoradas até outro cabeçalho). Remove `**` das linhas; a linha do cabeçalho tem `#` e `*` removidos. Cabeçalho repetido do mesmo N **substitui** o anterior. O campo `titulo` é calculado mas **não é usado** em nenhum outro lugar.
- `montarDados(materia, modulos, existente)` → objeto para a API: `Matéria` (do existente, se houver), `MÓDULO n` recebidos; se `existente['Tópico atual']` vazio → `Tópico atual = menor N recebido` (**número**); se nova → todos `CONCLUÍDO n=false`, `Prioridade='Média'`, `Status='Não iniciado'`; deriva `Prova` varrendo `Onde cai:\s*(ENEM|Concurso|Ambos)` em **todos** os módulos (novos + existentes): só `enem` → `ENEM`, só `concurso` → `Concurso`, senão `Ambos`. Só define `Prova` se achou alguma ocorrência — **inclusive sobrescrevendo** a prova de uma matéria existente.

#### `js/importar.js`
- Globais `form` (`#formImportar`) e `msg(texto,tipo)`.
- `btnImportar.onclick`: reset, preenche `#listaMaterias`, abre diálogo. `btnCopiar.onclick`: exige matéria; copia `montarPrompt` (fallback no textarea).
- `preparar()`: valida matéria; nenhum "MÓDULO N" → erro; N fora de 1–18 → erro; texto > `LIMITE_CELULA` → erro; busca matéria existente por nome (trim, case-insensitive); retorna `{existente, numeros, dados}`.
- `form.onsubmit`: desabilita `btnGravar`; **recarrega `materias` com `Api.listar()`** antes de decidir criar/atualizar; `confirm('Criar/Atualizar "X" com os módulos …?')`; chama `Api.atualizar`/`Api.criar`; fecha `#dlgImportar`; `carregar()` (de `app.js`).

#### `js/zip.js`
- `Zip.crc(dados)` — CRC-32 bit a bit.
- `Zip.abrir(buffer)` (async) lê o EOCD (últimos ~64 KB), o diretório central e devolve `{existe(nome), nomes(), gravar(mudancas), ler(nome)}`. Busca de nome é **case-insensitive**.
  - `ler`: métodos 0 (stored) e 8 (deflate via `DecompressionStream('deflate-raw')`); outro → erro. **Não valida CRC na leitura.**
  - `gravar(Map<nome,Uint8Array>)`: cria novo ZIP copiando as entradas originais intactas (sem recomprimir) e substituindo/adicionando as alteradas **sem compressão** (método 0), flags `0x0800` (UTF-8), data fixa `0x21`; mantém a ordem original (`mimetype` continua primeiro se já era); entradas novas vão ao final. Retorna `Blob` `application/epub+zip`.
- Limitações: sem ZIP64, sem criptografia, sem multi-disco.

#### `js/epub.js`
- `Epub.TIPOS` (extensão → MIME de imagens); `Epub.resolver(base, href)` → `{caminho, fragmento}` (usa `URL` com base fictícia `http://epub/`); `Epub.base64(bytes)` (em blocos de 0x8000).
- `Epub.abrir(buffer)` → objeto livro: lê `META-INF/container.xml` → OPF → `manifest` (`itens`) e `spine` (ignora `linear="no"`; erro se vazio); `titulo`/`autor` (`title`/`creator`); `sumario` de `nav.xhtml` (EPUB 3, `properties~=nav`) ou `toc.ncx` (EPUB 2) ou, se falhar, "Capítulo N". XML inválido tenta uma 2ª vez escapando `&` soltos (EPUBs gerados por IA).
  - Retorna `{titulo, autor, total, sumario[{titulo,indice,fragmento,nivel}], indicePorCaminho(c), caminho(i), tituloDoCapitulo(i), capitulo(i)}`.
  - `capitulo(i)`: parseia como `text/html`; remove `script, style, link, meta, iframe, object, embed, audio, video, base, form`; chama `Anot.limpar(body)`; remove atributos `on*`, `style`, `srcset`; imagens relativas viram `data:` URI (via `zip.ler`); `src`/`href` com esquema externo são removidos (img) ou, para `<a>`, `http(s)/mailto` abrem em nova aba e outros esquemas perdem o `href`; links internos recebem `data-epub-caminho`/`data-epub-fragmento` e `href="#"`; retorna `body.innerHTML`. **O CSS do EPUB é totalmente descartado.**
- Depende de `Zip` e `Anot`.

#### `js/biblioteca.js`
- `Biblioteca`: IndexedDB `planoEstudos.leitor` v1; stores `livros` (metadados) e `arquivos` (`{id, blob}`), ambos `keyPath:'id'`.
- `banco()` (lazy), `transacao(lojas, modo, acao)`, `listar()` (por `lidoEm` desc), `obter(id)`, `arquivo(id)` → Blob, `salvar(meta, blob)`, `atualizar(id, mudancas|fn(meta))` (get+put na mesma transação), `salvarArquivo(id, blob)`, `remover(id)`.
- Sem rotina de migração (apenas `onupgradeneeded` da v1).

#### `js/anotacoes.js`
- `Anot.ARQ='META-INF/anotacoes.json'`; `Anot.CORES` {amarelo,verde,azul,rosa}.
- `mesclar(a,b)`: por `id`, vence o de maior `mod`. `igual(a,b)`: compara conjuntos `id:mod`.
- `nos(raiz)`: nós de texto do corpo (exclui script/style/iframe/object/audio/video/form). `localizar(texto,g)`: usa `inicio/fim` se o trecho bate; senão procura ocorrências de `g.texto` e escolhe a mais próxima de `g.inicio`, priorizando as que têm `g.antes` como prefixo. `pintar(raiz,g)`: envolve nós em `<mark data-plano data-id data-cor [data-nota title]>` (`createElementNS` XHTML; ignora nós cujo pai é table/tbody/thead/tr/ul/ol); `limpar(raiz)`.
- `ler(buffer)` → itens válidos (`id` string, `mod` number) ou `[]`. `gravar(blob, itens)` → novo Blob: grava `{versao:1, itens}` em `META-INF/anotacoes.json` e **reescreve cada capítulo XHTML** que tenha grifos (limpa marcas antigas, pinta os não apagados, serializa); capítulo ausente ou XML inválido fica só no JSON.

#### `js/leitor.js` (só leitura — Leitor.html)
- `PREFS_LEITOR='planoEstudos.leitor'` (`{tamanho:110, tema:'auto'}`). Objeto `Leitor` com estado `livro, id, indice, token, pendente, timer, prefs`. Auto-inicia em `DOMContentLoaded`.
- Telas: `iniciar` (liga botões, bloqueia drop de arquivos na página, `pagehide`/`visibilitychange` → `salvarPosicao`, chama `abrirInicial`), `abrirInicial` (`?id=` ou último livro lido; atualiza a URL com `history.replaceState`), `semLivro(texto)`, `voltarParaLivros` (salva posição e vai para `Livros.html`).
- Leitura: `comecar` (salva posição do livro anterior, monta sumário, `Notas.abrir`, `irPara` na posição salva, `Notas.sincronizar`; ajusta `document.title`), `irPara(i,{rolagem,fragmento,grifo})` (usa `token` para descartar capítulos obsoletos; salva posição ao trocar), `atualizarBarra`, `alternarSumario`, `aoCarregar` (listeners no documento do iframe; `Notas.ligar`), `seguirLink`, `tecla` (Esc: fecha sumário → volta a `Livros.html`; ignora se o menu está aberto ou o evento já foi tratado; ←/→ trocam capítulo).
- Posição: `rolagemAtual()`, `agendarSalvar()` (500 ms), `salvarPosicao()`. Aparência: `guardarPrefs`, `aplicarTema` (`data-tema` em `#leitor`), `mudarTamanho` (80–200 %), `estilizar`, `css()`, `montarDocumento`.
- **Removido para `livros.js`:** biblioteca, Drive, abrir/enviar arquivo e arrastar-e-soltar de `.epub`.

#### `js/livros.js` (Livros.html)
- Objeto `Livros` (`arquivosDrive`): `iniciar`, `ligarConfig` (diálogo de URL+token), `ligarSoltar` (drag-and-drop em toda a página), `mostrar` (desenha, sincroniza o Drive em silêncio, `Notas.retomar()`), `mensagem`, `statusDrive`, `abrir(id)` (`location.href = 'Leitor.html?id=' + encodeURIComponent(id)`).
- Lista: `cartaoLivro`, `cartaoDrive`, `desenharBiblioteca` (locais + remotos concatenados, **sem deduplicar** — ver C5).
- Drive: `sincronizarDrive`, `abrirDoDrive` (baixa base64 → Blob → `Epub.abrir`; id `drive:<id>`; mescla anotações; grava no IndexedDB; navega), `enviarParaDrive` (usa `Epub.base64`).
- Local: `abrirArquivo` (id `nome:size:lastModified`; **se a gravação no IndexedDB falhar, não abre** — o leitor só lê do IndexedDB).

#### `js/menu.js` (todas as páginas)
- IIFE; chave `localStorage['planoEstudos.menu']` (`'fechado'`/`'aberto'`). Ver seção 3.2.1.

#### `js/notas.js`
- **15/12/2026:** `iniciar()` só liga os botões da tela (`ligarTela()`) se `#btnMarcar` existir (Leitor.html) e sempre registra o evento `online`; em `Livros.html` o arquivo é usado apenas para `retomar`/`sincronizar`. `sincronizar` usa `typeof Leitor !== 'undefined'` porque não há `Leitor` em `Livros.html`.
- `Notas`: estado `itens, selecao, editando, fila, timers`. `iniciar` (liga botões + evento `online` → `retomar`).
- `abrir(livro,id)` carrega `meta.anotacoes`; esconde `btnSalvarDrive` se `meta.driveId`; mensagem "Salvo só neste navegador…" para locais.
- Criação: `novo(dados)` (`id=crypto.randomUUID()`, `capitulo=Leitor.livro.caminho(indice)`, `nota:''`, `cor:'amarelo'`, `mod:Date.now()`), `marcadorAqui()`, `marcar()` (alterna marcador a ±0,02 de rolagem no mesmo capítulo), `grifar(cor, comNota)`, `editar`, `fecharNota(excluir)` (exclusão = `apagado:true`).
- Seleção: `ligar(doc)` (por capítulo; `selectionchange` com debounce 250 ms) e `lerSelecao(doc)` (calcula `inicio/fim/texto/antes` sobre o texto concatenado de `Anot.nos(article)`).
- Persistência/render: `mudar(item)` (mescla em memória, `pintar`, `listar`, `Biblioteca.atualizar` com `pendente:true`, `agendar`), `pintar`, `listar` (ordenadas por capítulo e `inicio`).
- Drive: `agendar(id)` (4 s), `sincronizar(id)` (fila serial; ver 3.6; erros engolidos, só mostra status se o livro está aberto), `retomar()` (sincroniza registros `pendente && driveId`).
- Arquivo: `comAnotacoes()`, `nomeArquivo()` (título sem `\/:*?"<>|`), `baixar()` (download), `enviar()` (**cria novo arquivo** no Drive via `Api.enviarEpub`; descobre o id por `r.id||r.fileId` ou por listagem por nome mais recente; migra o registro local para `drive:<id>` e apaga o antigo).
- Executa `Notas.iniciar()` no final.

#### `js/gerenciador-prompts.js` (IIFE, só `prompts.html`)
- Reimplementa localmente: leitura/gravação de overrides (`planoEstudos.prompts.v1`), `slug`, carga do manifest (`fetch`).
- Estado: `base`, `itens`, `selecionado`, `dirty`. Funções: `desenharLista`, `selecionar` (confirma se há alterações), `marcarAlteracao`, `salvarAtual` (exige nome e template), `restaurar` (remove override; **só para prompts que existem em `base`**, senão retorna sem aviso), `duplicar` (id `slug(nome-copia)-xxxx`), `exportar` (`{schema:'plano-estudos-prompts', version:1, prompts: itens}` → `prompts-plano-de-estudos.json`), `importar(file)` (aceita array ou objeto; valida `schema`; exige `id`,`name`,`template:string`; grava **todos** como override), `iniciar`, `btnNovo` (usa `prompt()` do navegador).

### 5.3 Dados e prompts (JSON)

- `prompts/manifest.json`: `{version:1, prompts:[{id,name,description,file}, …]}` — lista `mapa-estudos` e `geracao-aulas`. Adicionar um prompt-base = novo JSON + entrada no manifest.
- `prompts/mapa-estudos.json`: `template` com `{{materia}}`. Exige a IA responder com "MÓDULO N — Título" (máx. 18), tópicos numerados, linhas com "Onde cai: ENEM/Concurso/Ambos", "Ponto de checagem" e "Verificação de cobertura"; usa "CONTINUA NO MÓDULO X". **É um contrato com `parser.js`.**
- `prompts/geracao-aulas.json`: `template` com `{{numero}}`, `{{materia}}`, `{{nome_arquivo}}`, `{{modulo}}`. Pede um EPUB 3 (estrutura de arquivos especificada, `<h1>` por capítulo, `<h2>` por seção, SVG embutido, sem JS/recursos externos) — compatível com o que `epub.js` consegue ler.

### 5.4 CSS (folha ativa: `css/main.css` → `@import` em ordem)

| Arquivo | Função |
|---|---|
| `main.css` | Só `@import`: base → layout → components → sections (**não importa** `prompts.css`, que é linkado direto por `prompts.html`; não importa `style.css`) |
| `base/tokens.css` | Variáveis (cores, prioridades, fontes, espaçamentos, raios, sombras) + sobrescrita `prefers-color-scheme: dark` |
| `base/reset.css`, `typography.css` | Reset, `[hidden]{display:none!important}`, foco, bloqueio de rolagem com `dialog[open]`, tipografia |
| `layout/page.css`, `header.css` | Fundo pautado, `.container`, `main.container`, cabeçalho `.topo`, `.marca` |
| `components/*` | `icons` (`.sprite`,`.icone`), `buttons` (`button`, `.primario`, `.perigo`, `.btn-icone`, `.pequeno`, `.grande`, `.botao-link`), `forms` (`.campo`, `.rotulo`, `.check`), `badges` (`.selo`, `.chip`), `alert` (`.aviso`, `.mensagem`, `.erro`, `.nota`, `[data-tipo=erro|sucesso]`), `progress`, `accordion` (`.painel`), `dialog` (`.dialogo*`, bottom-sheet no mobile) |
| `sections/resumo|filtros|lista` | Estatísticas, filtros responsivos, `.cartao` (cor por `data-prioridade`, `data-completo`) |
| `sections/modal-materia|modal-importar` | Formulário de matéria (`.campos`, `.gerar*`, `.modulos`, `.modulo`) e passos numerados da importação (`.passos`, `.passo`) |
| `sections/leitor.css` | Leitor em `Leitor.html` (`.leitor` ocupa a área ao lado do menu, `height:100dvh`), temas `[data-tema=claro|escuro|sepia]` (redefinem os mesmos tokens), barras, sumário (`.sumario`, `--nivel`; só empurra o texto a partir de 72rem), anotações (`.barra-grifo`, `.anotacao`, `.sumario--notas`), `.leitor__vazio-tela`. Seu comentário avisa que as cores do livro saem destes tokens via `Leitor.css()` |
| `sections/livros.css` | Página Livros: `.soltar`, `.livros`, `.livro*`, `.livro__nuvem`, `.livros__vazio` (movidos de `leitor.css`) |
| `layout/menu.css` | Estrutura `.app`/`.app__conteudo`, menu lateral (`.menu`, `.menu__topo`, `.menu__item`, `.menu__fundo`), gaveta no celular e coluna recolhível em telas largas (`html.menu-recolhido`) |
| `sections/prompts.css` | Estilos do gerenciador; redefine `.selo` (verde) **apenas** em `prompts.html` |
| `style.css` | CSS monolítico antigo. **Nenhum HTML/JS/CSS o referencia** (verificado por busca) |

Classes usadas em HTML/JS **sem regra CSS**: `livro--drive`, `pagina-prompts` (inócuas hoje).

---

## 6. Fluxos principais do sistema

1. **CRUD de matérias** — seção 3.3. Chave de atualização/remoção é o **nome** da matéria (`Api.atualizar(nomeAntigo, dados)`).
2. **Marcar progresso** — checkbox "Concluído" por módulo (só persiste ao salvar o formulário). Se o módulo marcado é o "tópico atual", o seletor avança para o próximo preenchido e pendente. **Não há transição automática de `Status`.**
3. **Gerar aula (EPUB)** — botão no formulário → copia prompt → o usuário usa uma IA externa que cria o `.epub` → abre em "Ler EPUB" (local ou via Drive).
4. **Importar mapa** — seção 3.4.
5. **Ler EPUB** — seção 3.5. Em `Livros.html` escolher um livro (local ou Drive) abre `Leitor.html?id=…`. Teclas no leitor: ←/→ capítulos; Esc fecha o sumário e depois volta para `Livros.html`.
6. **Anotar e sincronizar** — seção 3.6. Marcadores: botão com ícone de marcador na barra do leitor (alterna). Grifos: selecionar texto → barra de cores (amarelo/verde/azul/rosa) ou "Grifar com nota". Clique em grifo abre edição.
7. **Gerenciar prompts** — `prompts.html`: carrega base + overrides, edita, salva em `localStorage`, exporta/importa JSON.

---

## 7. Regras de negócio (implementadas)

**Matérias / formulário**
- Nome obrigatório e único (case-insensitive) — validado **só no frontend**.
- Máx. 18 módulos (`MÓDULO 1..18`). Só módulos com texto aparecem no formulário; os demais não são enviados no `atualizar` (o app assume que o backend preserva o que não vier — **não confirmado**).
- Progresso = (`CONCLUÍDO n` verdadeiros) / (módulos com texto). Cartão fica "completo" quando todos concluídos.
- Busca: nome + 18 módulos. Filtros: Prova/Prioridade/Status por igualdade exata, combinados (AND).
- Resumo conta apenas `Estudando`, `Não iniciado` e `Prioridade Alta` (`Status` só admite 2 valores no `ENUMS`).

**Importação de mapa** (`parser.js` + `importar.js`)
- Cabeçalho reconhecido: linha **inteira** `MÓDULO N` com título opcional **após** `—`, `–`, `:` ou `-` (aceita `#`, `**`, acentuação `MÓDULO/MODULO`). **Verificado:** `MÓDULO 3 Sem traço` (sem separador) **não** é cabeçalho e o texto é absorvido pelo módulo anterior.
- Captura termina em "Verificação de cobertura" / "Continua no módulo".
- N entre 1 e 18; cada módulo ≤ 50.000 caracteres.
- Matéria existente → atualiza só os módulos recebidos; mantém os demais; define `Tópico atual` só se vazio; **recalcula `Prova`** se houver "Onde cai:" (sobrescreve o valor atual). Matéria nova → `Prioridade='Média'`, `Status='Não iniciado'`, conclusões `false`.
- Sempre há `confirm()` antes de gravar.

**Leitor / anotações**
- IDs de livro: local `nome:tamanho:lastModified`; Drive `drive:<fileId>`.
- Posição: `{indice, rolagem(0–1)}`; salva com debounce de 500 ms e ao trocar capítulo/tela.
- Mesclagem de anotações: **última modificação (`mod`) por `id` vence**; exclusão = tombstone `apagado:true` (não remover fisicamente).
- Marcador alterna se já existe um a < 0,02 de rolagem no mesmo capítulo.
- Fonte 80–200 % (passo 10); temas `auto|claro|escuro|sepia`.
- Sincronização Drive: automática 4 s após cada mudança, ao ficar `online`, ao abrir o livro (`Leitor.comecar`) e ao abrir `Livros.html` (`Notas.retomar`); livros locais só após "Salvar no Drive".

**Prompts**
- Override local (`localStorage`) tem prioridade sobre o JSON-base; variáveis `{{x}}` desconhecidas ficam literais.

**Autenticação/autorização:** o frontend não tem login. A única proteção é o **token** enviado no corpo do POST; sua validação ocorre no Apps Script (ausente do ZIP).

---

## 8. Modelos, tabelas, coleções e estruturas de dados

### 8.1 Registro de matéria (linha da planilha — contrato do cliente)
Colunas usadas: `Matéria` (chave), `Prova`, `Prioridade`, `Status`, `Tópico atual`, `MÓDULO 1…18` (texto), `CONCLUÍDO 1…18` (booleano ou string "true"/"false", lido via `marcado()`). Nome/estrutura real da planilha/aba **não confirmados**. Observação de tipos: `Tópico atual` chega ao backend como **número** (via `montarDados`) ou **string** (via `FormData` do formulário).

### 8.2 IndexedDB `planoEstudos.leitor` v1
- `livros` (meta): `id`, `titulo`, `autor`, `total`, `adicionadoEm`, `lidoEm`, `posicao:{indice,rolagem}`, `anotacoes:[…]`; para livros do Drive também `driveId`, `origem:'drive'`; `pendente` (booleano, definido por `Notas.mudar`/`sincronizar`).
- `arquivos`: `{id, blob}`.

### 8.3 Item de anotação (`anotacoes.json` → `{versao:1, itens:[…]}`)
Comuns: `id` (UUID), `tipo` (`'grifo'|'marcador'`), `capitulo` (caminho do XHTML no EPUB), `nota`, `cor`, `mod` (ms), `apagado?`. Grifo: `texto`, `inicio`, `fim`, `antes` (≤30 chars de contexto). Marcador: `rolagem` (0–1), `texto` (≤100 chars). O campo transitório `novo` nunca é persistido. Grifos também viram `<mark data-plano data-id data-cor [data-nota] style="background-color:…">` no XHTML ao gravar.

### 8.4 `localStorage`
| Chave | Conteúdo |
|---|---|
| `planoEstudos.api` | `{url, token}` |
| `planoEstudos.leitor` | `{tamanho, tema}` |
| `planoEstudos.prompts.v1` | `{ [id]: {id,name,description,template,file?} }` |

### 8.5 Prompt JSON
`{id, name, description, file, template}`; manifest `{version, prompts[]}`; export do gerenciador `{schema:'plano-estudos-prompts', version:1, prompts[]}`.

---

## 9. APIs e integrações

### 9.1 Google Apps Script (contrato **inferido do cliente**)
- `POST <url /exec>`, `Content-Type: text/plain;charset=utf-8`, corpo `{token, action, …}`. Resposta esperada `{ok:true, data}` ou `{ok:false, error}`.

| `action` | Campos extras | `data` esperado pelo cliente |
|---|---|---|
| `listar` | — | array de objetos com as colunas de `CAMPOS`/`ENUMS` |
| `criar` | `dados` | (ignorado) |
| `atualizar` | `materia`, `dados` | (ignorado) |
| `remover` | `materia` | (ignorado) |
| `epub_listar` | — | array `{id, name, modifiedTime?}` |
| `epub_enviar` | `nome`, `mimeType`, `base64` | `{id}` ou `{fileId}` (opcional; senão o cliente lista por nome) |
| `epub_atualizar` | `fileId`, `base64` | (ignorado) |
| `epub_baixar` | `fileId` | `{base64}` |

- Não confirmado: validação do token, tratamento de duplicidade, limites de tamanho do payload base64, semântica de `atualizar` para campos ausentes, nome/aba da planilha, pasta do Drive.

### 9.2 Google Fonts
`index.html` e `prompts.html` carregam fontes remotas; o CSS tem fallback `system-ui`.

### 9.3 IA
Nenhuma chamada a provedor de IA. O fluxo é copiar/colar manual.

---

## 10. Configurações e dependências

- **Sem dependências npm**, sem build. Servir a pasta por **HTTP** (`python -m http.server 8000`, conforme `docs/README.md`): `prompts/*.json` são lidos por `fetch`, que não funciona de forma confiável em `file://`.
- Configuração do usuário (URL do `/exec` + token) feita no diálogo "Configurar API" e guardada no navegador.
- Requisitos de navegador: `<dialog>`, IndexedDB, `DecompressionStream('deflate-raw')` (sem fallback), `crypto.randomUUID`, `:has()`, `color-mix()`, `??=`, optional chaining. Sem matriz de compatibilidade documentada.
- Constantes ajustáveis: `LIMITE_CELULA` (parser.js), debounces (`500 ms` posição, `250 ms` seleção, `4000 ms` sync), tamanho de fonte 80–200, `data-tema`.

---

## 11. Pontos críticos e cuidados para manutenção

1. **Escopo global compartilhado.** Todos os scripts de `index.html` compartilham o escopo global: um `const/let` de mesmo nome em dois arquivos causa `SyntaxError`. Nomes globais existentes incluem `$`, `el`, `form`, `msg`, `preparar`, `materias`, `atual`, `avisar`, `filtrar`, `abrir`, `carregar`, `executar`, `configurar`, `STORAGE_KEY`, `PREFS_LEITOR`, `LIMITE_CELULA`. `importar.js` depende das globais `materias` e `carregar` de `app.js`.
2. **Ordem dos `<script>`** (seção 3.2). `leitor.js` e `notas.js` auto-inicializam no fim do arquivo.
3. **IDs do HTML** são consumidos diretamente por `$('…')`. Renomear/remover exige varrer `ui.js`, `app.js`, `importar.js`, `leitor.js` e `notas.js` (os que usam `$('…')`).
4. **`CAMPOS`/`ENUMS`** = colunas e valores da planilha. Mudar exige o Apps Script e a planilha. O parser também grava textos em `Prova/Prioridade/Status` — valores devem continuar dentro de `ENUMS`.
5. **Contrato prompt ↔ parser:** `prompts/mapa-estudos.json` precisa continuar produzindo `MÓDULO N — Título`, "Onde cai:" e os marcadores de fim reconhecidos por `parser.js`. Editar um sem o outro quebra a importação (e o usuário pode editar o prompt em `prompts.html`).
6. **Variáveis `{{…}}`** dos prompts são substituídas em `prompt.js`; remover uma do template não gera erro, mas deixar uma desconhecida a mantém literal.
7. **Chave `planoEstudos.prompts.v1`** é compartilhada por `prompt.js` e `gerenciador-prompts.js` (lógica duplicada nos dois — alterar formato exige mexer em ambos).
8. **`Zip.gravar` é artesanal.** Mudanças podem invalidar EPUBs. Mantém `mimetype` primeiro apenas porque preserva a ordem original; entradas alteradas ficam sem compressão. Validar com leitores reais (e `epubcheck`) após qualquer alteração.
9. **Formato de anotações** (`anotacoes.json`, `<mark data-plano …>`) é contrato entre `anotacoes.js`, `notas.js`, `leitor.js` e arquivos já gravados no Drive; mudar exige compatibilidade retroativa (`versao`).
10. **Tombstones:** não apagar fisicamente itens `apagado` sem rever a sincronização.
11. **Offsets de grifo** são calculados sobre o texto do `<article>` do iframe (HTML parseado) e reaplicados ao XHTML no `gravar`; `localizar` tem fallback por proximidade (ver hipótese H1, seção 12).
12. **Segurança:** token em `localStorage` (legível por JS da origem) e no corpo de cada POST; HTML do EPUB é sanitizado em `Epub.capitulo` e renderizado em `iframe sandbox="allow-same-origin"` **sem** `allow-scripts` (principal defesa). `allow-same-origin` é necessário porque o pai injeta listeners no documento do iframe — não adicionar `allow-scripts` sem rever.
13. **Concorrência no leitor:** `Leitor.token` descarta capítulos obsoletos; `salvarPosicao` lê o estado antes do `await` (evita gravar a posição de outro livro); `Notas.fila` serializa sincronizações. Preservar esses padrões.
14. **IndexedDB v1 sem migração:** alterar stores exige `onupgradeneeded` com migração.
15. **Efeitos de rede implícitos:** abrir `Livros.html` chama `Api.listarEpubs` (se API configurada) e `Notas.retomar`.
16. **Sem testes automatizados.** Toda mudança precisa de validação manual no navegador.
17. **Navegação entre páginas.** O livro aberto viaja só pelo `id` na URL; o conteúdo vem do IndexedDB (`planoEstudos.leitor`). IDs contêm `:` e espaços — sempre `encodeURIComponent`/`URLSearchParams`.
18. **Posição de leitura ao sair da página** depende de `pagehide`/`visibilitychange` (gravação assíncrona, best effort) e de `voltarParaLivros()` (que aguarda a gravação).
19. **Menu:** o estado recolhido fica em `<html class="menu-recolhido">` (script inline no `<head>` de cada página). Ao criar uma página nova, copie o `<aside id="menu">`, o `#menuFundo`, o `<script>` do `<head>` e inclua `js/menu.js` por último.

---

## 12. Limitações, dúvidas e inconsistências identificadas

**Não localizado / não confirmável**
- Código do Apps Script, estrutura real da planilha, permissões, formato exato de resposta/erro, validação do token.
- Qualquer execução em navegador (nenhum teste de UI foi feito).

**Inconsistências confirmadas no código**
- **C1.** `separarModulos` não reconhece cabeçalho sem separador (`MÓDULO 3 Título`); o texto cai no módulo anterior (verificado em execução).
- **C2.** `titulo` retornado por `separarModulos` nunca é usado.
- **C3.** Importar para matéria **existente** pode sobrescrever `Prova` (derivada de todos os módulos, novos e antigos).
- **C4.** `Tópico atual` é número no fluxo de importação e string no formulário (tipos mistos enviados à API).
- **C5.** `Leitor.desenharBiblioteca` concatena livros locais e arquivos do Drive sem deduplicar: um livro do Drive já em cache (`drive:<id>`) aparece duas vezes (cartão local + cartão "Drive").
- **C6.** Prompts criados/duplicados em `prompts.html` não são consumidos por nenhum fluxo (só `mapa-estudos` e `geracao-aulas`). "Restaurar padrão" em prompt sem base retorna sem mensagem.
- **C7.** O texto de ajuda de `prompts.html` omite `{{nome_arquivo}}`, que `prompt.js` e o prompt de aulas usam; `docs/README.md` o menciona.
- **C8.** `css/style.css` é órfão; classes `livro--drive` e `pagina-prompts` não têm regra CSS.
- **C9.** Lógica duplicada: overrides/slug/manifest em `prompt.js` e `gerenciador-prompts.js`; conversão para base64 em `Epub.base64` e em `Leitor.enviarParaDrive` (este usa `String.fromCharCode(...spread)`).
- **C10.** Texto do estado vazio do leitor cita "Abrir arquivo .epub", mas o botão se chama "Abrir local". *(Corrigido em `Livros.html`, 15/12/2026.)*
- **C11.** `Status` só tem 2 valores e nada o altera automaticamente ao estudar/concluir.
- **C12.** Falhas de `Notas.sincronizar` são engolidas (`.catch(()=>{})`); só aparecem no status se o livro estiver aberto.
- **C13.** `Notas.enviar` ("Salvar no Drive") sempre cria arquivo novo via `epub_enviar`; evitar duplicidade depende do servidor (não verificado).
- **C15.** Em `Epub.capitulo`, `<img>` com URL externa tem o `src` removido, mas `<image href="http(s)://…">` (SVG) com esquema externo é **mantido** (o laço faz `continue`). O sandbox sem scripts limita o risco, mas há possibilidade de requisição externa.
- **C16.** *(novo, 15/12/2026)* Arrastar um `.epub` para dentro de `Leitor.html` não abre o livro (só exibe aviso); a adição de livros é feita em `Livros.html`.
- **C14.** `docs/Contexto_do_Projeto.md` (anterior) cita `README.md`/`.gitignore` na raiz e "37 arquivos"; este ZIP tem `docs/README.md` e não tem `.gitignore`.

**Hipóteses (não comprovadas)**
- **H1.** O offset do grifo é medido no HTML parseado do iframe e reaplicado no XHTML parseado no `gravar`; diferenças de nós de texto (espaços em branco) poderiam deslocar a marcação, mitigado por `localizar`. Não testado.
- **H2.** `exportar()` do gerenciador revoga a URL do Blob logo após `click()`; pode falhar em alguns navegadores. Não testado.
- **H3.** Tamanho de payload base64 em `epub_enviar/atualizar` pode esbarrar em limites do Apps Script. Desconhecido.

---

## 13. Mapa de tarefas (ponto de partida — confira as dependências antes de editar)

| Tipo de tarefa | Arquivos inicialmente relevantes | Dependências a verificar |
|---|---|---|
| Alteração visual geral / tema | `css/base/tokens.css`, `css/components/*`, `css/layout/*` | Tokens também usados por `Leitor.css()` e redefinidos em `leitor.css` (temas) |
| Cartões, resumo, filtros | `js/ui.js` (`UI.cartao/resumo`), `js/app.js` (`filtrar`), `css/sections/lista.css|resumo.css|filtros.css` | `CAMPOS`, `ENUMS`, `data-prioridade`, `data-completo` |
| Formulário de matéria / módulos | `js/ui.js` (`UI.formulario/modulo`), `js/app.js` (submit), `css/sections/modal-materia.css`, `index.html` (`#dlgMateria`) | Nomes de campos = colunas da planilha; checkboxes só dos módulos exibidos |
| Regra de negócio de matéria (duplicidade, validação) | `js/app.js`, `js/config.js`, `js/api.js` | Validação existe só no cliente; Apps Script ausente |
| Importação de mapa / parser | `js/parser.js`, `js/importar.js`, `prompts/mapa-estudos.json` | Contrato prompt↔parser; `LIMITE_CELULA`; `montarDados` (Prova/Tópico atual) |
| Prompts (conteúdo) | `prompts/*.json`, `prompts/manifest.json` | Variáveis `{{…}}`; overrides em `localStorage` podem mascarar o JSON-base |
| Prompts (código / gerenciador) | `js/prompt.js`, `js/gerenciador-prompts.js`, `prompts.html`, `css/sections/prompts.css` | Chave `planoEstudos.prompts.v1`; lógica duplicada nos dois JS |
| Banco de dados local (biblioteca) | `js/biblioteca.js`, `js/livros.js`, `js/leitor.js`, `js/notas.js` | Versão do IndexedDB, forma dos metadados, ids `drive:` |
| Leitura de EPUB / compatibilidade | `js/epub.js`, `js/zip.js`, `js/leitor.js`, `Leitor.html` | Sanitização, spine/nav/ncx, data URIs, sandbox do iframe |
| Aparência do leitor / temas / fonte | `js/leitor.js` (`css()`, `aplicarTema`), `css/sections/leitor.css`, `Leitor.html` | Tokens por `data-tema`; `localStorage planoEstudos.leitor` |
| Grifos, marcadores, notas | `js/notas.js`, `js/anotacoes.js`, `js/leitor.js` (`aoCarregar`), `Leitor.html` (`barraGrifo`, `dlgNota`), `css/sections/leitor.css` | Formato `anotacoes.json`, offsets, tombstones, `Anot.pintar/gravar` |
| Sincronização Drive / API | `js/api.js`, `js/notas.js` (`sincronizar`, `enviar`), `js/livros.js` (`abrirDoDrive`, `enviarParaDrive`, `sincronizarDrive`), `js/anotacoes.js` | Contrato do Apps Script (ausente), base64, fila serial, ids |
| Autenticação / token | `js/api.js`, `js/app.js` (`configurar`), `index.html` (`#dlgConfig`) | Token em `localStorage` e no corpo do POST; validação só no servidor |
| Configuração / execução | `docs/README.md`, `index.html` (scripts, fontes), `js/config.js` | Servir por HTTP; ordem dos scripts |
| Correção de erro | Arquivo/linha do erro + chamadores | Fluxo assíncrono completo (`irPara` token, `Notas.fila`, `executar`) e globais envolvidas |
| Biblioteca de EPUBs / Drive (tela) | `Livros.html`, `js/livros.js`, `css/sections/livros.css` | `Notas.retomar`, ids `drive:`, `Leitor.html?id=` |
| Menu lateral / navegação entre páginas | `js/menu.js`, `css/layout/menu.css`, `css/layout/header.css`, `<aside id="menu">` das 4 páginas | Classe `menu-recolhido`, chave `planoEstudos.menu`, breakpoint 56rem |
| Estrutura de `index.html` | `index.html` + todos os JS que usam `$('id')` | IDs, `hidden`, ordem de scripts, ARIA/foco |

---

## 14. Procedimento obrigatório para futuras alterações

1. Entender a solicitação e os critérios de aceitação.
2. Consultar este contexto.
3. Identificar os arquivos diretamente envolvidos (seção 13).
4. Solicitar ao usuário apenas os arquivos necessários que não estejam disponíveis.
5. Examinar os arquivos adicionais solicitados.
6. Rastrear dependências e impactos (globais, IDs, chaves de armazenamento, formatos de dados, ordem de scripts).
7. Implementar preservando o comportamento não relacionado.
8. Testar/validar o que for possível (no mínimo `node --check` nos JS alterados; idealmente teste manual no navegador) e **relatar exatamente o que foi feito**.
9. Atualizar este documento quando arquitetura, fluxos, regras ou responsabilidades mudarem.
10. Gerar o ZIP de entrega: `[NOME_DO_PROJETO]_Arquivos atualizados.zip`, apenas com arquivos criados/alterados (inclua `Contexto_do_Projeto.md` se atualizado), caminhos relativos preservados; confirmar que o ZIP existe.

---

## 15. Histórico de atualização do contexto

### 15/12/2026 — criação do contexto na raiz
- Criado `Contexto_do_Projeto.md` na raiz, a partir de análise integral do ZIP `prompts.zip` (43 arquivos).
- Reanalisados todos os 14 JS, 2 HTML, 3 JSON e 22 CSS linha a linha; `docs/README.md` e `docs/Contexto_do_Projeto.md` (anterior) lidos e usados para conferência.
- Divergências registradas em relação ao contexto anterior: estrutura de arquivos (`README`/`.gitignore`), contagem de arquivos, e novos achados C1–C15.
- Executado: `node --check` (14 JS), parse dos JSON, execução sintética de `separarModulos`/`montarDados`, cruzamento de IDs/classes. **Não executado:** testes em navegador, Apps Script, validação EPUB.
- Nenhum arquivo-fonte foi modificado.

### 15/12/2026 — quatro páginas e menu lateral com botão de fechar
- Páginas: `index.html` (plano), `prompts.html`, `Livros.html` (lista de EPUBs + Drive) e `Leitor.html` (leitura). O leitor e a biblioteca saíram do `index.html`; `leitor.js` foi dividido em `leitor.js` (leitura) e `livros.js` (biblioteca/Drive).
- Menu lateral: botão de fechar (`#btnMenuFechar`); em tela larga recolhe a coluna e o `#btnMenu` do cabeçalho reaparece (estado em `localStorage['planoEstudos.menu']`); `menu.js`/`menu.css`/`header.css` alterados. O leitor passou a usar o mesmo menu (deixou de ser tela cheia).
- `notas.js`: botões só ligados se existirem; `sincronizar` tolera ausência de `Leitor`. `ui.js`: texto do aviso de prompt copiado ("Livros").
- Executado: `node --check` nos 5 JS alterados/novos; cruzamento de IDs `$('…')` × HTML por página; contagem de chaves nos CSS; testes em jsdom (com `matchMedia`, Biblioteca/Api/Notas simulados) do comportamento do `menu.js`, da lista de `Livros.html` e do estado vazio de `Leitor.html`. **Não executado:** teste em navegador real (layout/CSS, iframe, IndexedDB, troca de página com gravação de posição), Apps Script, validação EPUB. `config.js`, `epub.js`, `zip.js`, `anotacoes.js`, `prompt.js` e `parser.js` não foram reanalisados (só incluídos nas páginas).
- Pendente de decisão: remover ou substituir `docs/Contexto_do_Projeto.md` (versão anterior).
