# CONTEXTO DO PROJETO: Plano de Estudos

Mapa lógico do projeto. Leia inteiro antes de criar ou editar qualquer arquivo.
`OBJETIVO.md` diz O QUE o sistema faz. Este arquivo diz COMO. Se divergirem, pergunte antes de decidir.

## 1. Decisões técnicas
- HTML, CSS e JavaScript puro, com ES Modules. Sem framework e sem build.
- Rodar por servidor local (`npx serve` ou Live Server) ou hospedagem estática. Abrir por `file://` não funciona.
- Bibliotecas via CDN, com versão fixa anotada na seção 12: PDF.js, epub.js, JSZip, marked, DOMPurify.
- Nomes em português; arquivos em kebab-case. Meta: até 200 linhas por arquivo.
- Interface em pt-BR, responsiva, navegável por teclado.

## 2. Regras de arquitetura
1. Fluxo de dependência: `pages -> features/reader -> ui -> data -> core`. Nunca no sentido contrário.
2. Telas e features só acessam dados por `data/repositorio.js`.
3. HTML não tem CSS nem JS inline. Cada página carrega `global.css`, seu CSS e um único `<script type="module">`.
4. Todo texto vindo do usuário, da IA ou de arquivo passa por `escapar` ou DOMPurify.
5. Nenhum segredo no código. Client ID do Google e URL do Apps Script são digitados nas configurações.
6. Toda ação tem retorno visível: carregando, sucesso ou erro com o que fazer.

## 3. Layout e identidade
Ideia central: mesa de estudo com marca-texto. O progresso é uma trilha de segmentos (um por módulo), preenchidos como grifo. É o único elemento chamativo.

| Token | Claro | Uso |
|---|---|---|
| --fundo | #F3F5F7 | página |
| --superficie | #FFFFFF | painéis |
| --tinta | #17213A | texto |
| --caneta | #2747D9 | ações e links |
| --grifo | #FFE24A | progresso e destaque |
| --ok | #1E8A5F | concluído |
| --alerta | #C7364A | urgente e excluir |

Fontes: Bricolage Grotesque (títulos) e Atkinson Hyperlegible (texto). Espaços: 4, 8, 12, 16, 24, 40. Raio: 6 em controles, 12 em painéis.
Listas em linhas, não em grade de cartões. Alinhamento à esquerda. Animação só em resposta a uma ação (e uma na entrada da home).

```
Home                          Mapa
+----+---------------------+  +----+--------------------------------+
|nav | Continuar: Matéria  |  |nav | Mapa   [Formato v] [Prompts] [+]|
|    | Módulo 3  [Estudar] |  |    | filtros: status, prioridade     |
|    | ▮▮▮▯▯▯             |  |    | Matemática  Alta  ▮▮▯▯   40%   |
|    | Mapa | Ler          |  |    | Português   Média ▮▯▯▯   25%   |
+----+---------------------+  +----+--------------------------------+

Modal da matéria (tela cheia)        Leitor
+-------------+------------------+   +---------------------------------+
| Prioridade  | Módulo atual     |   | voltar  título  Aa tema exportar|
| Dificuldade | [Gerar conteúdo] |   +---------+-----------+-----------+
| Prova       |------------------|   | sumário | texto     | anotações |
| Status      | 1 Frações  [...] |   |         | (máx 70ch)|           |
+-------------+------------------+   +---------+-----------+-----------+
```
No celular: menu embaixo, modal em uma coluna, sumário e anotações viram gavetas.

## 4. Fluxos
**Primeiro acesso:** qualquer tela chama `exigirFonte()`. Sem configuração, abre a escolha: Local, Google Drive (arquivo JSON) ou Planilha. Arquivo JSON importa e exporta em qualquer modo.

**Fonte global e por tela:** a global fica no LocalStorage; a troca em uma tela fica no SessionStorage e mostra um selo "usando X nesta tela".

**Criar mapa:** nova matéria (nome e configurações) -> copiar prompt do mapa -> colar resposta -> validar JSON -> prévia editável -> confirmar. Erro de JSON aponta o problema e não apaga o texto colado. Reimportar preserva módulos concluídos, casando por título.

**Estudar:** "Estudar agora" define o módulo atual -> "Gerar conteúdo" copia o prompt -> usuário gera na IA -> importa o arquivo já vinculado ao módulo -> lê. No formato guiado não há arquivo: o estudo acontece no chat.

**Concluir:** marcar módulo atualiza o progresso (concluídos / total). O próximo pendente é sugerido, mas o usuário pode estudar fora de ordem. Todos concluídos sugere Status "Finalizado".

**Sincronizar:** salva primeiro no local, depois envia. Offline entra na fila. Conflito: vence o `atualizadoEm` mais recente, item a item. Exclusão é marcada com `removido: true`.

## 5. Modelo de dados
```json
{
  "versao": 1,
  "atualizadoEm": "ISO",
  "materias": [{
    "id": "", "nome": "",
    "prioridade": "media", "dificuldade": "base-fraca", "tipoProva": "enem", "status": "pendente",
    "moduloAtualId": null, "atualizadoEm": "ISO", "removido": false,
    "modulos": [{ "id": "", "ordem": 1, "titulo": "", "topicos": [""], "concluido": false }]
  }],
  "materiais": [{
    "id": "", "materiaId": "", "moduloId": "", "nome": "", "tipo": "pdf|epub|md",
    "origem": "local|drive", "driveId": null, "posicao": "", "percentual": 0, "atualizadoEm": "ISO", "removido": false
  }],
  "anotacoes": [{
    "id": "", "materialId": "", "tipo": "grifo|marcador|nota", "cor": "amarelo",
    "ancora": {}, "trecho": "", "nota": "", "atualizadoEm": "ISO", "removido": false
  }]
}
```
Listas fixas:
- prioridade: baixa, media, alta, urgente
- dificuldade: base-fraca, muita-dificuldade, pouca-dificuldade, base-forte
- tipoProva: enem, faculdade, concursos, enem-faculdade, enem-concursos, faculdade-concursos, todos
- status: iniciado, estudando, pausado, pendente, cancelado, finalizado
- formato (config): epub, pdf, markdown, guiado

Âncora: PDF `{pagina, retangulos}`; EPUB `{cfi}`; Markdown `{bloco, inicio, fim}`.

## 6. Onde cada dado mora
| Dado | Local | Drive | Planilha |
|---|---|---|---|
| Matérias e módulos | localStorage `pe:banco` | plano.json | sim |
| Arquivos | IndexedDB | pasta materiais/ | não |
| Anotações | IndexedDB | anotacoes.json | não |
| Configurações e prompts editados | localStorage `pe:config`, `pe:prompts` | não | não |

## 7. Integrações
**Drive:** Google Identity Services, escopo `drive.file`. O app cria a pasta "Plano de Estudos". Com esse escopo ele só enxerga o que ele mesmo criou ou o usuário abriu por ele: arquivo colocado à mão no Drive não aparece, deve ser importado pelo app. Exige Client ID e origem autorizada no Google Cloud.

**Planilha:** Apps Script publicado como Web App. GET devolve o banco; POST recebe `{acao, materia}` com `Content-Type: text/plain` (evita preflight de CORS). Uma linha por matéria; colunas: ID, Matéria, Prova, Prioridade, Dificuldade, Status, Módulo atual, AtualizadoEm, Dados (JSON dos módulos). Migrar planilha antiga com colunas MÓDULO 1 a 18 só se o usuário pedir. O script deve exigir uma chave definida nas propriedades dele; URL e chave não vão para o Git.

## 8. Prompts
Variáveis: `{{materia}} {{modulo_numero}} {{modulo_titulo}} {{topicos}} {{prioridade}} {{dificuldade}} {{tipo_prova}} {{formato_instrucoes}} {{nome_arquivo}}`.
`nome_arquivo`: `modulo-N-materia.ext`, sem acentos ou espaços. Variável desconhecida ou sem valor gera aviso antes de copiar.

**mapa.md** deve pedir: divisão da matéria em módulos ordenados e tópicos granulares, ajustada a prova e dificuldade, respondendo somente `{"modulos":[{"titulo":"","topicos":[""]}]}`.

**conteudo.md** deve pedir: abertura (objetivo, pré-requisitos, lista de tópicos); para cada tópico: Ideia central, Explicação passo a passo, Exemplos, Como cai na prova, Resumo para anotar e 3 Exercícios; fechamento com Ponto de Checagem, Teste Final de 10 questões e gabarito comentado. Termina com `{{formato_instrucoes}}`.

**Blocos de formato:** todos proíbem LaTeX e cortes silenciosos; se dividir, parar em tópico completo, nomear `-parte-N` e informar a frase para pedir a próxima.
- EPUB: arquivo EPUB 3 real (`mimetype` primeiro e sem compressão, container.xml, content.opf, nav.xhtml, um XHTML por capítulo, style.css; sem JS nem recurso externo). Sem ferramenta de arquivo: avisar antes e usar Markdown.
- PDF: arquivo real, sumário clicável, quebra por tópico, caixas de destaque. Mesma alternativa em Markdown.
- Markdown: `#` para abertura, tópicos e fechamento; `##` para subseções; `CONTINUA NO TÓPICO X.Y`.
- Guiado: um tópico por vez, esperar respostas, corrigir e só avançar quando o usuário pedir. No NotebookLM, o texto serve como fonte e a dinâmica pode não ser seguida.

## 9. Leitores
`leitor-base` recebe um motor com a mesma interface:
`abrir(blob, elemento)`, `sumario()`, `irPara(posicao)`, `posicaoAtual()`, `selecao() -> {ancora, trecho}`, `pintar(anotacao)`, `apagar(id)`, `aplicarAparencia({tema, fonte})`.
No PDF, "tamanho da fonte" é zoom. PDF escaneado não permite grifo: avisar. Exportação com anotações só em EPUB e Markdown.
URL: `leitor-<tipo>.html?id=<materialId>`.

## 10. Arquivos e correlações
Total: 68 arquivos, em 23 lotes.

| Arquivo | Responsabilidade | Depende de | Expõe |
|---|---|---|---|
| `css/base/tokens.css` | Cores, fontes, espaços, temas claro/sépia/escuro | - | `--fundo --superficie --tinta --tinta-suave --borda --realce --caneta --sobre-caneta --grifo --grifo-suave --sobre-grifo --ok --alerta --fonte-titulo --fonte-texto --fonte-codigo --tamanho-pequeno/base/medio/grande/titulo --espaco-1..6 --raio-controle --raio-painel --sombra-painel --nav-largura --nav-altura --leitura-largura --z-nav --z-modal --z-toast --duracao --curva` |
| `css/base/base.css` | Reset, tipografia, foco, movimento reduzido | tokens | estilos globais, `.oculto-visual` |
| `css/global.css` | Só @import de base, layout e componentes | todos de css/base, layout, components | - |
| `css/layout/navegacao.css` | Trilho lateral (desktop) e barra inferior (mobile) | tokens | `.nav .nav__lista .nav__item .nav__rotulo` (item ativo: `aria-current="page"`) |
| `css/components/botoes.css` | Botões e ações | tokens | `.btn` + `--primario --sutil --perigo --grande --icone`; estados `disabled`, `aria-busy="true"` |
| `css/components/formularios.css` | Campos, selects, área de upload | tokens | `.campo .campos .campo__rotulo .campo__ajuda .campo__erro .campo--erro .solte-aqui .solte-aqui--ativo` |
| `css/components/modal.css` | Diálogo comum e tela cheia | tokens | `.modal .modal--cheio .modal__cabeca .modal__corpo .modal__rodape .modal__colunas` |
| `css/components/listas.css` | Linhas de matéria, módulo, material e trilha de progresso | tokens | `.lista .linha .linha__titulo .linha__meta .linha__acoes .linha--atual .linha--concluida .selo .selo--ok .selo--alerta .trilha .trilha__segmento .trilha__segmento--feito .trilha__segmento--atual .trilha__texto .trilha--entrada` |
| `css/components/avisos.css` | Toast, estado vazio, carregando, erro | tokens | `.toasts .toast .toast--ok .toast--erro .vazio .vazio__titulo .vazio__texto .carregando .carregando__roda .erro .erro__titulo` |
| `js/core/constantes.js` | Listas fixas e chaves de armazenamento | - | PRIORIDADES, DIFICULDADES, TIPOS_PROVA, STATUS, FORMATOS, CHAVES |
| `js/core/util.js` | ID, data, slug sem acento, escape de HTML | - | novoId, agora, slug, escapar |
| `js/core/eventos.js` | Avisa a tela quando os dados mudam | - | ouvir, emitir |
| `js/data/modelo.js` | Cria e valida objetos do JSON | constantes, util | novoBanco, novaMateria, novoModulo, validarBanco |
| `js/data/local.js` | LocalStorage: mapa e configurações | constantes, modelo | lerBanco, salvarBanco, lerConfig, salvarConfig |
| `js/data/idb.js` | IndexedDB: binários dos materiais e anotações | constantes | salvarArquivo, lerArquivo, listarArquivos, removerArquivo, lerAnotacoes, salvarAnotacoes |
| `js/data/arquivo-json.js` | Importar e exportar backup JSON | modelo, local | exportarJSON, importarJSON |
| `js/data/drive-auth.js` | Login Google (token só em memória) | local | entrar, obterToken, sair |
| `js/data/drive.js` | Pasta, leitura e upload no Drive | drive-auth | garantirPasta, lerJSON, salvarJSON, listarMateriais, enviarArquivo, baixarArquivo |
| `js/data/planilha.js` | Adaptador do Apps Script (só mapa) | local, modelo | lerDaPlanilha, salvarNaPlanilha, testarConexao |
| `js/data/sync.js` | Mescla por atualizadoEm e fila offline | modelo | mesclar, enfileirar, processarFila |
| `js/data/repositorio.js` | ÚNICA porta de dados das telas | todos de js/data, eventos | carregar, salvarMateria, removerMateria, salvarModulo, salvarAnotacao, listarMateriais, definirFonte |
| `js/ui/navegacao.js` | Monta o menu em todas as telas | util | montarNavegacao |
| `js/ui/modal.js` | Abrir, fechar, confirmar | util | abrirModal, confirmar |
| `js/ui/avisos.js` | Toast, vazio, carregando | util | avisar, estadoVazio, carregando |
| `js/ui/tema.js` | Tema e tamanho de fonte | local | aplicarTema, alternarTema, ajustarFonte |
| `js/ui/config-fonte.js` | Modal de fonte de dados e primeiro acesso | modal, repositorio | abrirConfigFonte, exigirFonte |
| `index.html` | Homepage | global.css, home.css, pages/home.js | - |
| `css/pages/home.css` | Estilo da homepage | tokens | - |
| `js/pages/home.js` | Retomar estudo atual e atalhos | repositorio, navegacao, config-fonte | - |
| `mapa.html` | Estrutura do Mapa de Estudo | global.css, mapa.css, pages/mapa.js | - |
| `css/pages/mapa.css` | Lista e detalhe da matéria | tokens | - |
| `js/pages/mapa.js` | Orquestra a tela | features do mapa, repositorio | - |
| `js/features/materias.js` | Lista, filtros, progresso, criar e excluir | repositorio, modal | renderMaterias, progresso |
| `js/features/materia-modal.js` | Modal em tela cheia e configurações | materias, modulos, prompt-builder | abrirMateria |
| `js/features/modulos.js` | Adicionar, remover, concluir, definir atual | repositorio | renderModulos |
| `js/features/prompt-builder.js` | Junta template, formato e variáveis | constantes, local, prompts/ | montarPrompt, copiarPrompt |
| `js/features/importar-mapa.js` | Valida a resposta JSON da IA e mostra prévia | modelo, repositorio, modal | abrirImportacaoMapa |
| `prompts/mapa.md` | Template do mapa (responde JSON) | variáveis | - |
| `prompts/conteudo.md` | Template da aula | variáveis | - |
| `prompts/formato-epub.md` | Bloco de saída EPUB | nome_arquivo | - |
| `prompts/formato-pdf.md` | Bloco de saída PDF | nome_arquivo | - |
| `prompts/formato-markdown.md` | Bloco de saída Markdown | - | - |
| `prompts/formato-guiado.md` | Bloco de tutor interativo | - | - |
| `prompts.html` | Editor de Prompts | global.css, prompts.css, pages/prompts.js | - |
| `css/pages/prompts.css` | Editor e prévia | tokens | - |
| `js/pages/prompts.js` | Editar, pré-visualizar, salvar, restaurar | prompt-builder, local | - |
| `ler.html` | Biblioteca | global.css, biblioteca.css, pages/biblioteca.js | - |
| `css/pages/biblioteca.css` | Lista por matéria | tokens | - |
| `js/pages/biblioteca.js` | Orquestra a biblioteca | features/biblioteca, importar-arquivo | - |
| `js/features/biblioteca.js` | Une materiais locais e do Drive | repositorio | renderBiblioteca, urlLeitor |
| `js/features/importar-arquivo.js` | Upload, arrastar e vincular ao módulo | repositorio, modal | abrirImportacao |
| `css/pages/leitor.css` | Layout único dos 3 leitores | tokens | - |
| `js/reader/leitor-base.js` | Barra, sumário, temas, progresso; recebe um motor | tema, anotacoes, repositorio | iniciarLeitor(motor) |
| `js/features/anotacoes.js` | Grifos, marcadores, notas | repositorio, modal | iniciarAnotacoes(motor) |
| `js/reader/motor-pdf.js` | PDF.js | PDF.js | motorPdf |
| `leitor-pdf.html` | Leitor de PDF | leitor.css, pages/leitor-pdf.js | - |
| `js/pages/leitor-pdf.js` | Liga motorPdf ao leitor-base | leitor-base, motor-pdf | - |
| `js/reader/motor-epub.js` | epub.js + JSZip | epub.js, JSZip | motorEpub |
| `leitor-epub.html` | Leitor de EPUB | leitor.css, pages/leitor-epub.js | - |
| `js/pages/leitor-epub.js` | Liga motorEpub ao leitor-base | leitor-base, motor-epub | - |
| `js/reader/motor-md.js` | marked + DOMPurify | marked, DOMPurify | motorMd |
| `leitor-md.html` | Leitor de Markdown | leitor.css, pages/leitor-md.js | - |
| `js/pages/leitor-md.js` | Liga motorMd ao leitor-base | leitor-base, motor-md | - |
| `js/features/exportar-md.js` | Markdown com grifos e notas | anotacoes | exportarMd |
| `js/features/exportar-epub.js` | EPUB com grifos e notas | JSZip, anotacoes | exportarEpub |
| `apps-script/Code.gs` | API da planilha | Planilha Google | doGet, doPost |
| `.gitignore` | Ignora backups e materiais pessoais | - | - |
| `README.md` | Como rodar, configurar Google e publicar | tudo | - |

## 11. Estrutura de pastas
```
plano-de-estudos/
  index.html
  mapa.html
  prompts.html
  ler.html
  leitor-pdf.html
  leitor-epub.html
  leitor-md.html
  .gitignore
  README.md
apps-script/
  Code.gs
css/
  global.css
css/base/
  tokens.css
  base.css
css/components/
  botoes.css
  formularios.css
  modal.css
  listas.css
  avisos.css
css/layout/
  navegacao.css
css/pages/
  home.css
  mapa.css
  prompts.css
  biblioteca.css
  leitor.css
js/core/
  constantes.js
  util.js
  eventos.js
js/data/
  modelo.js
  local.js
  idb.js
  arquivo-json.js
  drive-auth.js
  drive.js
  planilha.js
  sync.js
  repositorio.js
js/features/
  materias.js
  materia-modal.js
  modulos.js
  prompt-builder.js
  importar-mapa.js
  biblioteca.js
  importar-arquivo.js
  anotacoes.js
  exportar-md.js
  exportar-epub.js
js/pages/
  home.js
  mapa.js
  prompts.js
  biblioteca.js
  leitor-pdf.js
  leitor-epub.js
  leitor-md.js
js/reader/
  leitor-base.js
  motor-pdf.js
  motor-epub.js
  motor-md.js
js/ui/
  navegacao.js
  modal.js
  avisos.js
  tema.js
  config-fonte.js
prompts/
  mapa.md
  conteudo.md
  formato-epub.md
  formato-pdf.md
  formato-markdown.md
  formato-guiado.md
docs/
  CONTEXTO.md   (este arquivo)
  OBJETIVO.md   (texto original do projeto)
```
Fora do repositório: planilha Google, projeto no Google Cloud (Client ID), Web App do Apps Script e backups `.json`.

## 12. Registro vivo (atualizar a cada edição)
**Versões das bibliotecas:** fontes via Google Fonts (`@import` em `tokens.css`): Atkinson Hyperlegible 400/700 e Bricolage Grotesque 500-800.

**Mudanças:** uma linha por lote: `lote | arquivos | o que mudou nos contratos`.
- 3 | `modal.css`, `listas.css`, `avisos.css` | Modal é `<dialog class="modal">` (`showModal()`). `.toasts` deve ser criado por `avisos.js` com `popover="manual"` e `showPopover()`, para aparecer acima de um modal aberto. Trilha: um `.trilha__segmento` por módulo, `--feito`/`--atual`; na home, `.trilha--entrada` e `style="--i:N"` em cada segmento feito. Linha: `.linha` (use `<a>`/`<button>` se clicável) com `.linha__titulo`, `.linha__meta`, `.linha__acoes`.
- 2 | `navegacao.css`, `botoes.css`, `formularios.css` | Marcação esperada de `navegacao.js`: `<nav class="nav"><ul class="nav__lista"><li><a class="nav__item"><svg><span class="nav__rotulo">`. `body:has(.nav)` ganha padding para o menu. Campos: `<div class="campo"><label class="campo__rotulo">`. Upload: `<label class="solte-aqui"><input type="file">`.
- 1 | `tokens.css`, `base.css`, `global.css` | Tokens fixados (seção 10). Temas por `data-tema` (`claro`, `escuro`, `sepia`) no `<html>`; sem o atributo vale o tema do sistema. Usa `light-dark()`. `.oculto-visual` criada.

**Pendências e dúvidas:**
- `js/ui/tema.js` (lote 9) deve gravar `document.documentElement.dataset.tema`; "auto" remove o atributo.
- Breakpoint padrão do mobile: 48rem (não cabe em variável CSS; repetir nos `@media`).
- `--ok` sobre branco tem contraste aproximado de 4,3:1 (cálculo manual): usar em ícones, barras e texto em negrito, não em texto pequeno.

Se este arquivo passar de 800 linhas, mover as seções 5 a 9 para `CONTRATOS.md` e deixar aqui o link.

## 13. Checklist de arquivos desenvolvidos
Marcar `[x]` só com o arquivo completo. `[~]` = parcial, com o motivo em Pendências.

**Lote 1**
- [x] `css/base/tokens.css`
- [x] `css/base/base.css`
- [x] `css/global.css`

**Lote 2**
- [x] `css/layout/navegacao.css`
- [x] `css/components/botoes.css`
- [x] `css/components/formularios.css`

**Lote 3**
- [x] `css/components/modal.css`
- [x] `css/components/listas.css`
- [x] `css/components/avisos.css`

**Lote 4**
- [ ] `js/core/constantes.js`
- [ ] `js/core/util.js`
- [ ] `js/core/eventos.js`

**Lote 5**
- [ ] `js/data/modelo.js`
- [ ] `js/data/local.js`
- [ ] `js/data/idb.js`

**Lote 6**
- [ ] `js/data/arquivo-json.js`
- [ ] `js/data/drive-auth.js`
- [ ] `js/data/drive.js`

**Lote 7**
- [ ] `js/data/planilha.js`
- [ ] `js/data/sync.js`
- [ ] `js/data/repositorio.js`

**Lote 8**
- [ ] `js/ui/navegacao.js`
- [ ] `js/ui/modal.js`
- [ ] `js/ui/avisos.js`

**Lote 9**
- [ ] `js/ui/tema.js`
- [ ] `js/ui/config-fonte.js`
- [ ] `index.html`

**Lote 10**
- [ ] `css/pages/home.css`
- [ ] `js/pages/home.js`
- [ ] `mapa.html`

**Lote 11**
- [ ] `css/pages/mapa.css`
- [ ] `js/pages/mapa.js`
- [ ] `js/features/materias.js`

**Lote 12**
- [ ] `js/features/materia-modal.js`
- [ ] `js/features/modulos.js`
- [ ] `js/features/prompt-builder.js`

**Lote 13**
- [ ] `js/features/importar-mapa.js`
- [ ] `prompts/mapa.md`
- [ ] `prompts/conteudo.md`

**Lote 14**
- [ ] `prompts/formato-epub.md`
- [ ] `prompts/formato-pdf.md`
- [ ] `prompts/formato-markdown.md`

**Lote 15**
- [ ] `prompts/formato-guiado.md`
- [ ] `prompts.html`
- [ ] `css/pages/prompts.css`

**Lote 16**
- [ ] `js/pages/prompts.js`
- [ ] `ler.html`
- [ ] `css/pages/biblioteca.css`

**Lote 17**
- [ ] `js/pages/biblioteca.js`
- [ ] `js/features/biblioteca.js`
- [ ] `js/features/importar-arquivo.js`

**Lote 18**
- [ ] `css/pages/leitor.css`
- [ ] `js/reader/leitor-base.js`
- [ ] `js/features/anotacoes.js`

**Lote 19**
- [ ] `js/reader/motor-pdf.js`
- [ ] `leitor-pdf.html`
- [ ] `js/pages/leitor-pdf.js`

**Lote 20**
- [ ] `js/reader/motor-epub.js`
- [ ] `leitor-epub.html`
- [ ] `js/pages/leitor-epub.js`

**Lote 21**
- [ ] `js/reader/motor-md.js`
- [ ] `leitor-md.html`
- [ ] `js/pages/leitor-md.js`

**Lote 22**
- [ ] `js/features/exportar-md.js`
- [ ] `js/features/exportar-epub.js`
- [ ] `apps-script/Code.gs`

**Lote 23**
- [ ] `.gitignore`
- [ ] `README.md`
