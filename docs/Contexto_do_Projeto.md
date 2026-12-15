# Contexto do Projeto — Plano de Estudos

> **Base da análise:** conteúdo do ZIP `Plano-de-estudos.zip`, extraído em 15/12/2026.  
> **Escopo:** análise estática dos 37 arquivos presentes no ZIP. Nenhum arquivo-fonte foi alterado.  
> **Estado da documentação:** descreve a implementação encontrada no ZIP; confirme o código novamente antes de qualquer alteração.

## 1. Identificação do projeto

- **Nome identificado:** Plano de Estudos (o título HTML é `Plano de Estudos`; o diretório do projeto é `Plano-de-estudos-main`).
- **Objetivo observável:** aplicação web de acompanhamento de matérias para ENEM e concursos, com cadastro de matérias e módulos, progresso, importação de mapas de tópicos gerados por IA e leitura de livros EPUB com anotações. A aplicação usa uma API HTTP baseada em Google Apps Script para manipular uma planilha e, opcionalmente, arquivos EPUB no Google Drive.
- **Tecnologias:** HTML5, CSS3 e JavaScript no navegador, sem framework identificado; `fetch`, `localStorage`, IndexedDB, DOM APIs, File API, Blob, `DecompressionStream`, `DOMParser`, `XMLSerializer` e APIs de arrastar/soltar. Integração externa esperada com Google Apps Script/Google Sheets/Google Drive.
- **Estado geral:** frontend estático dividido em módulos JS globais carregados por `<script>` na página `index.html`. O backend do Apps Script não está no ZIP: `.gitignore` contém `.gs` e `/apps-script/`. Portanto, o contrato do servidor só pode ser descrito pelo que o cliente envia e espera receber.
- **Não identificados:** banco SQL, ORM, framework, bundler, gerenciador de pacotes, pipeline de build, suíte de testes ou configuração de deploy.

### Resumo funcional

1. Cadastro, edição e exclusão de matérias na planilha remota.
2. Busca textual em nome/conteúdo dos módulos e filtros por prova, prioridade e status.
3. Geração de prompt para IA produzir um mapa de tópicos; importação do texto retornado, separado por cabeçalhos `MÓDULO N`.
4. Geração de prompt para IA escrever o conteúdo de um módulo como EPUB (o frontend copia o prompt; não gera a aula nem o EPUB).
5. Biblioteca local de EPUBs no IndexedDB, leitura por capítulos, sumário, progresso e preferências visuais.
6. Importação/exportação e sincronização de EPUBs no Google Drive por meio da API configurada.
7. Grifos, marcadores e notas armazenados no próprio EPUB e nos metadados locais, com tentativa de sincronização remota.

## 2. Instruções para a próxima IA

1. Leia este `Contexto_do_Projeto.md` antes de explorar ou alterar o código.
2. Use-o como mapa inicial, nunca como substituto do código-fonte atual.
3. Não solicite nem releia todos os arquivos automaticamente. Comece pelos arquivos relacionados à tarefa descritos na seção **13. Mapa de tarefas**.
4. Confira o conteúdo-fonte dos arquivos envolvidos antes de editar; nomes e descrições deste documento não são prova suficiente do comportamento atual.
5. Rastreie imports (neste projeto, principalmente a ordem dos `<script>`), chamadas, IDs HTML, dados compartilhados e efeitos colaterais.
6. Peça ao usuário somente arquivos realmente necessários que não estejam disponíveis. Se descobrir uma dependência adicional, solicite especificamente esse arquivo e explique por quê.
7. Não invente endpoints, validações, regras de negócio ou respostas do Apps Script. O código do backend não está presente neste ZIP.
8. Preserve comportamentos não relacionados à solicitação. Se uma ambiguidade impedir uma alteração segura, faça uma pergunta objetiva antes de prosseguir.
9. Valide o que for possível. Não declare testes executados se não os executou.
10. Quando arquitetura, fluxos, regras ou responsabilidades mudarem, atualize este documento com o estado real do código.
11. Ao concluir alterações futuras, gere um ZIP contendo somente os arquivos criados/alterados, mantendo caminhos relativos, no padrão `[NOME_DO_PROJETO]_Arquivos atualizados.zip`.

## 3. Visão geral da arquitetura

### 3.1 Organização

É uma aplicação de página única sem framework. `index.html` declara toda a estrutura e carrega scripts clássicos, não módulos ES. Os objetos/constantes globais (`Api`, `UI`, `Leitor`, `Epub`, `Zip`, `Biblioteca`, `Anot`, `Notas`) cooperam diretamente.

```mermaid
flowchart TD
  H[index.html] --> CSS[css/main.css]
  H --> CFG[js/config.js]
  CFG --> API[js/api.js]
  API --> APP[js/app.js]
  APP --> UI[js/ui.js]
  APP --> IMP[js/importar.js]
  IMP --> PROMPT[js/prompt.js]
  IMP --> PARSER[js/parser.js]
  H --> ZIP[js/zip.js]
  ZIP --> EPUB[js/epub.js]
  EPUB --> LEITOR[js/leitor.js]
  LEITOR --> BIB[js/biblioteca.js]
  LEITOR --> ANOT[js/anotacoes.js]
  ANOT --> NOTAS[js/notas.js]
  NOTAS --> API
  NOTAS --> BIB
  API --> GAS[API Web do Google Apps Script]
  GAS --> SHEETS[Google Sheets]
  GAS --> DRIVE[Google Drive / EPUBs]
```

O diagrama representa dependências observadas no frontend e integrações declaradas pelo cliente. A existência/implementação real do Apps Script, planilha e Drive não foi verificada porque os arquivos correspondentes não estão no ZIP.

### 3.2 Inicialização

A página carrega `css/main.css` e, ao final do `body`, os scripts nesta ordem exata:

1. `js/config.js`
2. `js/api.js`
3. `js/ui.js`
4. `js/app.js`
5. `js/prompt.js`
6. `js/parser.js`
7. `js/importar.js`
8. `js/zip.js`
9. `js/epub.js`
10. `js/biblioteca.js`
11. `js/anotacoes.js`
12. `js/leitor.js`
13. `js/notas.js`

A ordem é importante porque os scripts usam globais definidos anteriormente. `app.js` chama `UI.montarFiltros()` e, se `Api.config().url` estiver preenchida, chama `carregar()`; caso contrário, abre o diálogo de configuração. `leitor.js` chama `Leitor.iniciar()` e `notas.js` chama `Notas.iniciar()` durante a avaliação do script.

### 3.3 Fluxo principal — matérias

```mermaid
flowchart TD
  A[Abertura da página] --> B{URL da API configurada?}
  B -- Não --> C[Diálogo de configuração]
  C --> D[Salvar URL e token no localStorage]
  D --> E[Api.listar]
  B -- Sim --> E
  E --> F[Atualizar resumo e lista]
  F --> G[Busca e filtros]
  F --> H[Nova matéria / editar matéria]
  H --> I[Validar nome e campos]
  I --> J[Api.criar ou Api.atualizar]
  J --> E
  F --> K[Excluir matéria]
  K --> L[Api.remover]
  L --> E
```

Os dados das matérias são obtidos da API, mantidos em memória na variável global `materias` e renderizados por `UI`. A busca filtra localmente a lista já carregada.

### 3.4 Fluxo de importação de mapa

1. O usuário abre “Gerar e importar mapa”.
2. `montarPrompt(materia)` constrói instruções para uma IA produzir módulos/tópicos; o frontend tenta copiar o prompt para a área de transferência.
3. O usuário cola a resposta da IA no formulário.
4. `separarModulos()` identifica cabeçalhos `MÓDULO N` e captura o texto até o próximo módulo ou marcadores de fim reconhecidos.
5. `preparar()` valida matéria, existência de módulos, faixa 1–18 e limite de 50.000 caracteres por célula.
6. `montarDados()` combina módulos recebidos com os já existentes e define alguns campos iniciais.
7. O formulário atualiza ou cria a matéria na API.

A aplicação não chama uma API de IA: o prompt é copiado e a resposta é colada manualmente.

### 3.5 Fluxo de leitura EPUB

1. O usuário abre o leitor e escolhe um arquivo local, arrasta um EPUB ou seleciona um EPUB listado no Drive.
2. `Epub.abrir()` lê o ZIP, encontra `META-INF/container.xml`, o OPF, o `spine`, metadados e sumário.
3. `Biblioteca` persiste metadados e Blob em IndexedDB (`planoEstudos.leitor`, stores `livros` e `arquivos`).
4. `Leitor.comecar()` prepara sumário, notas e posição anterior.
5. `Leitor.irPara()` carrega o capítulo e escreve um documento no `iframe#quadro` usando `srcdoc`.
6. O conteúdo do capítulo é sanitizado no cliente: scripts, estilos e diversos elementos são removidos; atributos de evento e estilos inline são removidos; imagens internas são convertidas para data URI; links internos são roteados pelo leitor.
7. A rolagem é salva após debounce de 500 ms e ao trocar de capítulo/tela.

### 3.6 Fluxo de anotações e Drive

Grifos, marcadores e notas são mantidos em `Notas.itens`, persistidos nos metadados IndexedDB e gravados no EPUB em `META-INF/anotacoes.json`; grifos também são refletidos como elementos `<mark>` no XHTML dos capítulos. A sincronização com Drive ocorre após debounce de 4 segundos e ao evento `online`, usando `Api.baixarEpub`, mesclagem por ID/data de modificação e `Api.atualizarEpub` quando necessário.

## 4. Estrutura de diretórios e arquivos

Raiz real dentro do ZIP: `Plano-de-estudos/Plano-de-estudos-main/`.

```text
Plano-de-estudos-main/
├── .gitignore
├── README.md
├── index.html
├── prompts.html
├── prompts/
│   ├── manifest.json
│   ├── mapa-estudos.json
│   └── geracao-aulas.json
├── css/
│   ├── main.css
│   ├── style.css
│   ├── base/
│   │   ├── reset.css
│   │   ├── tokens.css
│   │   └── typography.css
│   ├── components/
│   │   ├── accordion.css
│   │   ├── alert.css
│   │   ├── badges.css
│   │   ├── buttons.css
│   │   ├── dialog.css
│   │   ├── forms.css
│   │   └── icons.css
│   ├── layout/
│   │   ├── header.css
│   │   └── page.css
│   └── sections/
│       ├── filtros.css
│       ├── leitor.css
│       ├── lista.css
│       ├── modal-importar.css
│       ├── modal-materia.css
│       └── resumo.css
└── js/
    ├── anotacoes.js
    ├── api.js
    ├── app.js
    ├── biblioteca.js
    ├── config.js
    ├── epub.js
    ├── importar.js
    ├── leitor.js
    ├── notas.js
    ├── parser.js
    ├── prompt.js
    ├── ui.js
    └── zip.js
```

- ZIP recebido: 44 entradas no total, sendo 37 arquivos e 7 entradas de diretório.
- Todos os 37 arquivos presentes foram abertos e avaliados. Os arquivos de código, HTML e CSS foram lidos; arquivos pequenos como `.gitignore` e `README.md` também foram conferidos.
- Não havia dependências vendorizadas, `node_modules`, build, cache, banco local, migrações, imagens ou outros binários no ZIP.
- `css/style.css` existe, mas não é referenciado pelo `index.html`; a folha ativa é `css/main.css`, que importa a árvore modular.
- `README.md` contém apenas `# Plano-de-estudos`, sem instruções técnicas adicionais.

## 5. Descrição detalhada dos arquivos

### 5.1 Arquivos de raiz

#### `index.html`
- Documento principal e ponto de entrada visual. Define idioma `pt-BR`, viewport, título, preconnect e importação de Google Fonts (`Bricolage Grotesque` e `Source Sans 3`), além de `css/main.css`.
- Declara sprite SVG com símbolos usados pela interface.
- Declara cabeçalho e ações: configurar API, recarregar, abrir leitor, gerar/importar mapa e criar matéria.
- Declara áreas de resumo, filtros, aviso e lista.
- Declara diálogos de matéria, importação, configuração da API e edição de nota.
- Declara o leitor EPUB, biblioteca, controles de leitura, `iframe` sandbox, sumário e painel de notas.
- Os IDs HTML são contratos diretos para os seletores `$('id')` usados nos scripts. Alterar IDs exige procurar referências em todos os JS.
- O `iframe` usa `sandbox="allow-same-origin"` sem `allow-scripts`. O conteúdo carregado é atribuído por `srcdoc`.
- Scripts clássicos são carregados na ordem documentada na seção 3.2.

#### `README.md`
- Uma linha: `# Plano-de-estudos`.
- Não documenta instalação, execução, API, arquitetura ou testes.

#### `.gitignore`
- Contém `.gs` e `/apps-script/`.
- Indica que arquivos `.gs` e a pasta `apps-script` são excluídos do versionamento/entrega conforme esse padrão. A pasta ignorada não está presente no ZIP.
- Não se pode concluir pelo `.gitignore` qual código de backend existe ou qual versão está implantada.

#### `css/style.css`
- Folha CSS monolítica antiga/alternativa, com regras gerais de layout, botões, formulários, cartões, diálogos e módulos.
- **Não é carregada por `index.html`**. A folha efetiva é `css/main.css`. Antes de editar ou remover, confirmar se algum consumidor externo a utiliza (por exemplo, uma página alternativa que não veio no ZIP).

### 5.2 JavaScript

#### `js/config.js`
- Define `CAMPOS`: nomes das colunas da planilha. `materia` = `Matéria`, `atual` = `Tópico atual`, arrays de 18 colunas `MÓDULO 1..18` e `CONCLUÍDO 1..18`.
- Define `ENUMS`: `Prova` (`ENEM`, `Ambos`, `Concurso`), `Prioridade` (`Alta`, `Média`, `Baixa`) e `Status` (`Não iniciado`, `Estudando`).
- `marcado(v)`: converte valor para string minúscula e compara com `'true'`.
- `STORAGE_KEY = 'planoEstudos.api'`: chave do `localStorage` para configuração da API.
- É dependência compartilhada de `app.js`, `ui.js`, `parser.js` e `importar.js`. Mudanças nos nomes dos campos precisam ser compatibilizadas com a planilha e o Apps Script.

#### `js/api.js`
- Objeto global `Api`.
- `config()`: lê e faz parse do objeto JSON armazenado em `localStorage[STORAGE_KEY]`; retorna `{}` em erro.
- `salvarConfig(cfg)`: grava JSON no `localStorage`.
- `chamar(action, extra={})`: exige `url` e `token`; faz `POST` com `Content-Type: text/plain;charset=utf-8` e corpo JSON `{token, action, ...extra}`; lança erro para HTTP não-2xx, JSON inválido ou `json.ok` falso; retorna `json.data`.
- Métodos de domínio: `listar`, `criar(dados)`, `atualizar(materia,dados)`, `remover(materia)`.
- Métodos EPUB/Drive: `listarEpubs`, `enviarEpub(nome,mimeType,base64)`, `atualizarEpub(fileId,base64)`, `baixarEpub(fileId)`.
- O comentário explica que `text/plain` evita preflight CORS com Apps Script. O servidor não está disponível para confirmar se isso continua necessário.
- O cliente presume resposta JSON com `{ok, data}` ou `{ok:false, error}`. Para download, espera objeto com `base64`; para upload pode receber `id` ou `fileId`.

#### `js/app.js`
- Estado global: `materias` (array retornado por `Api.listar`) e `atual` (registro em edição, ou `null` na criação).
- `avisar(texto,tipo)`: atualiza texto e `data-tipo` do aviso.
- `filtrar()`: aplica busca sem diferenciar maiúsculas/minúsculas nos campos de matéria e módulos, além de filtros exatos de prova, prioridade e status; chama `UI.lista`.
- `abrir(item)`: define registro atual e chama `UI.formulario`.
- `carregar()`: chama `Api.listar`, atualiza resumo e lista; exibe erros.
- `executar(acao)`: desabilita botões do formulário, executa ação assíncrona, fecha diálogo e recarrega; mostra erro no formulário e reabilita botões.
- Submit do formulário: transforma `FormData` em objeto, coleta estado dos checkboxes exibidos, remove espaços externos do nome e impede nome vazio ou duplicado (comparação case-insensitive, exceto o próprio registro em edição); chama `Api.criar` ou `Api.atualizar`.
- `btnExcluir`: confirma e chama `Api.remover`.
- `configurar()`: preenche URL/token do formulário e abre diálogo.
- Submit da configuração: grava URL/token e chama `carregar`.
- Inicializa fechamento dos diálogos, botões e filtros. `Api.config().url` determina se carrega dados ou abre configuração.
- Observação: a validação de duplicidade está no frontend; não há prova de validação equivalente no backend.

#### `js/ui.js`
- Utilitários globais:
  - `$`: atalho para `document.getElementById`.
  - `el(tag,props,...filhos)`: cria elemento e adiciona filhos; usa propriedades/texto DOM, não concatena HTML.
  - `opcoes(select,valores,vazio)`: reconstrói opções de `<select>`.
  - `campo(nome,controle)`: associa rótulo e `name`.
  - `icone(nome)`: cria SVG `<use href="#i-NOME">`.
  - `tituloModulo(texto)`: remove prefixo `MÓDULO N —` da primeira linha.
- `UI.montarFiltros()`: popula filtros usando `ENUMS`.
- `UI.resumo(itens)`: calcula total de matérias, `Estudando`, `Não iniciado` e prioridade `Alta`.
- `UI.lista(itens,aoAbrir)` e `UI.cartao(item,aoAbrir)`: constroem cartões com prova, prioridade, status, progresso (checkboxes concluídos versus módulos preenchidos) e tópico atual.
- `UI.seletorAtual(valor)`: cria seletor para tópico atual.
- `UI.modulo(i,texto,concluido,aoEstudar)`: cria textarea, checkbox e botão “Estudar agora”; ao marcar o módulo atualmente selecionado, procura e seleciona o próximo módulo preenchido ainda não concluído.
- `UI.gerarAula(alvo)`: cria botão para montar prompt com `montarPromptAula`, copiar para clipboard e apresentar fallback em textarea se a cópia falhar. Não gera EPUB.
- `UI.formulario(item)`: constrói formulário dinâmico, enumera campos, mostra módulos preenchidos, permite adicionar módulos até 18, calcula alvo para gerar aula e sincroniza seletor/contagem.
- `alvo()` prioriza módulo atual preenchido; senão primeiro módulo preenchido não concluído; senão primeiro preenchido; retorna `-1` se nenhum.
- `sincronizar()` mantém opções do seletor conforme módulos visíveis e atualiza botão de geração.
- Depende de `CAMPOS`, `ENUMS`, `marcado`, `montarPromptAula` e dos IDs de `index.html`.

#### `js/prompt.js`
- Mantém a interface `montarPrompt(materia)` e `montarPromptAula(materia,numero,modulo)`, agora assíncronas.
- Carrega `prompts/manifest.json` e os JSON-base listados nele por `fetch`; mantém cache em memória durante a página.
- Aplica substituições do `localStorage` na chave `planoEstudos.prompts.v1` antes de preencher as variáveis `{{materia}}`, `{{numero}}`, `{{modulo}}` e `{{nome_arquivo}}`.
- `copiarTexto(texto)`: tenta `navigator.clipboard.writeText`; em falha, cria textarea temporário, seleciona e usa `document.execCommand('copy')`; retorna booleano.
- A geração continua sendo manual: o frontend monta e copia o texto, não chama um provedor de IA.

#### `js/gerenciador-prompts.js` e `prompts.html`
- Página independente de gerenciamento dos prompts, acessível pelo link “Prompts de IA” no cabeçalho de `index.html`.
- Permite visualizar o texto bruto, editar nome/descrição/conteúdo, salvar substituições no `localStorage`, restaurar o JSON-base, duplicar, criar prompts locais e importar/exportar um pacote JSON.
- Os novos prompts criados/duplicados ficam armazenados localmente e no backup exportado. Os fluxos atuais da aplicação continuam consumindo os IDs `mapa-estudos` e `geracao-aulas`; novos IDs exigem integração explícita em um fluxo para serem utilizados pela aplicação.

#### `prompts/*.json`
- `manifest.json` lista os prompts-base e seus arquivos.
- `mapa-estudos.json` contém o texto-base usado para gerar mapas; `geracao-aulas.json` contém o texto-base de aulas EPUB.
- Esses arquivos são a fonte padrão versionada no projeto. O navegador não grava diretamente neles: grava substituições no `localStorage`; exportar/importar JSON transporta as personalizações entre origens/dispositivos.

#### `js/parser.js`
- `LIMITE_CELULA = 50000`, indicado como limite do Google Sheets.
- `separarModulos(texto)`: percorre linhas; identifica cabeçalhos `MÓDULO N` (aceita variações de acento, Markdown e separadores `—–:-`), agrupa conteúdo por número; encerra captura em linha que começa com “verificação de cobertura” ou “continua no módulo”; remove marcações `**` das linhas de conteúdo.
- Retorna objeto indexado pelo número, com `titulo` e `texto`. Cabeçalhos repetidos para o mesmo número substituem a entrada anterior.
- `montarDados(materia,modulos,existente)`: monta objeto com nome, escreve módulos recebidos nos campos correspondentes e mantém módulos anteriores não substituídos; define tópico atual para o menor módulo recebido se ainda não houver; para matéria nova inicializa 18 conclusões como `false`, prioridade `Média` e status `Não iniciado`.
- Também procura `Onde cai: ENEM|Concurso|Ambos` em todos os módulos e define `Prova` conforme os valores encontrados.
- A regex `fim` interrompe o parse em marcadores reconhecidos; conteúdo posterior não entra nos módulos.
- Não há regra de validação de consistência pedagógica do mapa, apenas parsing/limites estruturais.

#### `js/importar.js`
- Liga os eventos do formulário de importação.
- Clique em `btnImportar`: reseta formulário, limpa mensagem, preenche datalist com matérias existentes e abre diálogo.
- Clique em `btnCopiar`: exige matéria e copia `montarPrompt(materia)`; fallback preenche textarea de resposta com o prompt para cópia manual.
- `preparar()`: lê matéria e resposta, chama `separarModulos`, valida presença de módulos, faixa 1–18 e limite de 50.000 caracteres por módulo; procura matéria existente sem diferenciar caixa; retorna dados montados.
- Submit: desabilita botão, atualiza `materias` com `Api.listar()` para evitar usar lista antiga, confirma operação e módulos, chama `Api.atualizar` ou `Api.criar`, fecha diálogo e recarrega.
- O `finally` reabilita botão mesmo em cancelamento/erro.

#### `js/biblioteca.js`
- Objeto `Biblioteca`: persistência local IndexedDB.
- Banco `planoEstudos.leitor`, versão 1, object stores `livros` e `arquivos`, ambos com `keyPath: 'id'`.
- `banco()`: cria conexão lazy; rejeita se IndexedDB indisponível.
- `transacao(lojas,modo,acao)`: encapsula transação e resolve com resultado do pedido quando a transação termina.
- `listar()`: lê todos os metadados e ordena por `lidoEm` decrescente.
- `obter(id)`, `arquivo(id)`: recuperam metadados e Blob.
- `salvar(meta,blob)`: grava arquivo e metadados em transação readwrite.
- `atualizar(id,mudancas)`: lê metadados e aplica objeto ou função transformadora antes de gravar; usada para posição e anotações.
- `salvarArquivo(id,blob)` e `remover(id)`: atualizam/removem stores correspondentes.
- Não existe rotina de migração além da criação inicial da versão 1.

#### `js/zip.js`
- Implementa leitor/gravador ZIP mínimo, suficiente segundo o comentário para EPUB.
- `Zip.crc(dados)`: calcula CRC-32.
- `Zip.abrir(buffer)`: procura assinatura do diretório central no final do arquivo, lê entradas e seus metadados; busca nomes sem diferenciar caixa.
- Retorna interface `existe`, `nomes`, `ler` e `gravar`.
- `ler(nome)`: suporta método 0 (stored) e 8 (deflate), usando `DecompressionStream('deflate-raw')`; outros métodos geram erro.
- `gravar(mudancas)`: copia entradas não alteradas e substitui/adiciona entradas alteradas sem compressão, montando cabeçalhos e diretório central.
- Limitações a considerar: a implementação é simplificada; não há evidência de suporte a ZIP64, criptografia, diretórios centrais ZIP multidisco ou validação explícita de CRC ao ler. A ordem das entradas é a ordem do diretório central; a função não implementa política específica para manter `mimetype` primeiro além do comentário, então isso deve ser validado antes de depender da conformidade EPUB após gravação.

#### `js/epub.js`
- `Epub.TIPOS`: mapeia extensões comuns de imagem para MIME.
- `resolver(base,href)`: resolve caminho relativo a um arquivo do pacote usando URL auxiliar e separa fragmento.
- `base64(bytes)`: converte bytes em base64 em blocos.
- `abrir(buffer)`:
  - abre ZIP com `Zip.abrir`;
  - lê e interpreta `META-INF/container.xml`, localiza `rootfile`/OPF;
  - lê itens do manifest e o `spine`, ignorando `linear="no"`;
  - exige ao menos um item no spine;
  - lê metadados `title` e `creator`;
  - cria índice caminho→capítulo;
  - tenta sumário EPUB 3 (`nav`) ou EPUB 2 (`ncx`); em falha/ausência, gera sumário genérico por capítulo;
  - retorna objeto do livro com título, autor, total, sumário, mapeamento e `capitulo(i)`.
- `capitulo(i)`: parseia XHTML/HTML, remove `script`, `style`, `link`, `meta`, `iframe`, `object`, `embed`, áudio, vídeo, `base` e `form`; remove atributos `on*`, `style` e `srcset`; converte imagens relativas locais em data URI; remove recursos externos com esquema; converte links internos em atributos `data-epub-*` e links externos HTTP/mailto para nova aba.
- Grifos `<mark data-plano>` são limpos antes da apresentação para que sejam redesenhados a partir dos dados de anotação.
- A tentativa de recuperar XML escapando `&` soltos é uma tolerância explícita a EPUBs com XML malformado.
- Dependências: `Zip`, `Anot` e APIs DOM/URL/Blob. `Epub` não gera EPUB; abre e transforma conteúdo para exibição.

#### `js/leitor.js`
- Constante `PREFS_LEITOR = 'planoEstudos.leitor'`.
- Objeto `Leitor`: estado do livro, lista remota de EPUBs, ID atual, índice do capítulo, token de concorrência, posição pendente, timer e preferências `{tamanho:110,tema:'auto'}`.
- `iniciar()`: carrega preferências do `localStorage`; configura tema, botões, inputs de arquivo, navegação, tema, iframe e drag-and-drop; registra teclado global.
- `abrirTela`, `fecharTela`, `mostrarBiblioteca`: alternam telas, salvam posição, limpam iframe e atualizam biblioteca.
- `cartaoLivro(meta)`: monta cartão de livro local com progresso e ação de remoção.
- `sincronizarDrive({silencioso})`: exige URL/token; chama `Api.listarEpubs`, guarda resultados e redesenha biblioteca.
- `desenharBiblioteca()`: combina cartões locais (IndexedDB) e remotos (Drive).
- `cartaoDrive(meta)`: exibe metadados remotos.
- `abrirDoDrive(meta)`: baixa base64, cria Blob, abre EPUB, lê/mescla anotações locais e do arquivo, salva cache local e começa leitura.
- `enviarParaDrive(arquivo)`: valida extensão/MIME, exige API, abre o EPUB antes de enviar, converte bytes para base64, envia e atualiza lista.
- `abrirDaBiblioteca(id)`: lê metadados/Blob local, abre e restaura posição.
- `abrirArquivo(arquivo)`: valida extensão/MIME, abre EPUB, cria ID local com nome/tamanho/lastModified, mescla anotações existentes e do arquivo, tenta salvar em IndexedDB e começa leitura mesmo se o armazenamento falhar (avisa que não será reaberto depois).
- `comecar(livro,id,posicao)`: salva posição anterior, atualiza estado/tela, monta sumário, abre notas, restaura capítulo/rolagem e inicia sincronização.
- `irPara(i,{rolagem,fragmento,grifo})`: valida índice, usa token para descartar carregamento antigo, salva posição ao trocar capítulo, obtém HTML e atualiza iframe via `srcdoc`.
- `atualizarBarra()`: atualiza título, botões anterior/próximo, progresso e estado do sumário.
- `alternarSumario()`: alterna sumário e fecha painel de notas.
- `aoCarregar()`: intercepta links internos, edição de grifos, teclado, drag-and-drop e rolagem; aplica posição/fragmento/grifo pendente; ativa `Notas`.
- `seguirLink(caminho,fragmento)`: navega entre capítulos ou fragmentos; links para fora do livro exibem aviso.
- `tecla(e)`: Escape fecha sumário, volta à biblioteca ou fecha leitor; setas esquerda/direita navegam capítulos; ignora modificadores e campos de formulário.
- `rolagemAtual`, `agendarSalvar`, `salvarPosicao`: calculam fração de rolagem e persistem posição/última leitura.
- `guardarPrefs`, `aplicarTema`, `mudarTamanho`, `estilizar`, `css`, `montarDocumento`: salvam/aplicam tema e fonte; tamanho limitado entre 80% e 200%; CSS do conteúdo é gerado a partir dos tokens de tema do leitor.
- Dependências fortes de `index.html`, `Biblioteca`, `Api`, `Epub`, `Anot`, `Notas`, `Zip` indiretamente e IDs DOM. Alterações no ciclo de abertura/capítulo precisam considerar salvamento de posição e concorrência assíncrona.

#### `js/anotacoes.js`
- Objeto `Anot`, responsável pelo modelo e persistência de anotações dentro do EPUB.
- `ARQ = 'META-INF/anotacoes.json'`; cores permitidas na interface: amarelo, verde, azul e rosa.
- `mesclar(a,b)`: une listas por `id`, mantendo o item com `mod` mais recente; exclusões são tombstones via `apagado`.
- `igual(a,b)`: compara conjuntos por pares `id:mod` ordenados.
- `nos(raiz)`: percorre nós de texto, excluindo ancestrais de script/style/iframe/object/audio/video/form.
- `localizar(texto,g)`: usa posição inicial/final salva; se texto mudou, procura ocorrência exata mais próxima, favorecendo prefixo `antes`.
- `pintar(raiz,g)`: encontra intervalo e envolve nós de texto com `<mark data-plano data-id data-cor>`; adiciona título/data-nota se houver nota.
- `limpar(raiz)`: remove marcas do projeto e normaliza nós.
- `ler(buffer)`: abre ZIP, lê JSON de anotações se existir, valida minimamente `id` string e `mod` number; retorna array vazio em erro.
- `gravar(blob,itens)`: grava JSON versionado (`versao:1`) e atualiza XHTML dos capítulos com grifos ativos; se capítulo não existir ou XML não puder ser parseado, preserva anotações no JSON sem marcação XHTML.
- Depende de `Zip` e APIs XML/DOM. O formato do JSON é um contrato interno compartilhado com `Notas`.

#### `js/notas.js`
- Objeto `Notas`, responsável pela interface de anotações e sincronização.
- Estado: `itens`, seleção atual, item em edição, fila serial de sincronização e timers por ID.
- `iniciar()`: conecta botões de marcador, notas, cores de grifo, edição, exclusão, download de EPUB, envio ao Drive e evento `online`.
- `abrir(livro,id)`: carrega metadados IndexedDB, obtém anotações, oculta painel/barra e configura botão de salvar no Drive conforme `driveId`.
- `novo(dados)`: cria ID UUID e associa capítulo atual.
- `marcadorAqui()`: cria marcador com capítulo, fração de rolagem e trecho textual próximo (até 100 caracteres).
- `marcar()`: alterna marcador próximo (tolerância de 0,02 na fração de rolagem).
- `ligar(doc)` e `lerSelecao(doc)`: observam seleção textual com debounce de 250 ms e calculam offsets, texto selecionado e contexto anterior.
- `grifar(cor,comNota)`: cria grifo, limpa seleção e opcionalmente abre diálogo de nota.
- `editar(item)` e `fecharNota(excluir)`: preenchem e fecham diálogo, salvando nota/cor ou tombstone de exclusão.
- `mudar(item)`: mescla estado em memória, redesenha e grava anotações/flag `pendente` no IndexedDB; agenda sincronização.
- `pintar()`: limpa e redesenha grifos ativos do capítulo atual.
- `listar()`: ordena anotações por capítulo e offset e monta lista navegável.
- `agendar(id)`: agenda sincronização em 4 segundos.
- `sincronizar(id)`: serializa operações em `fila`, baixa EPUB remoto, lê anotações, mescla, grava e envia ao Drive se a mesclagem divergir, atualiza cache local e metadados; falhas são absorvidas e apresentadas no status quando livro atual.
- `retomar()`: ao voltar online, sincroniza registros pendentes com `driveId`.
- `comAnotacoes()`: lê Blob local e aplica anotações; erro se arquivo ausente.
- `nomeArquivo()`: deriva nome do título, removendo caracteres inválidos para nome de arquivo.
- `baixar()`: gera URL temporária e dispara download do EPUB com anotações.
- `enviar()`: envia cópia anotada ao Drive, identifica ID remoto (resposta ou listagem por nome/data), grava registro local com ID `drive:...`, remove registro anterior e agenda sincronização.
- Atenção: `Notas.iniciar()` é executado no fim do próprio arquivo. O script depende de `Leitor` já declarado? O objeto `Leitor` é declarado no script anterior; os métodos só acessam seu estado quando chamados.

### 5.3 CSS

A folha ativa é `css/main.css`, que importa os arquivos abaixo. Os estilos são organizados por função; não há CSS-in-JS nem pré-processador identificado.

#### Base
- `css/base/tokens.css`: variáveis globais de cor, tipografia, espaçamento, largura, raios, sombras e transições; inclui substituição para `prefers-color-scheme: dark`.
- `css/base/reset.css`: box-sizing, margens/listas padrão, `[hidden]`, foco, bloqueio de rolagem com diálogo e redução de movimento.
- `css/base/typography.css`: fonte e hierarquia tipográfica de corpo/títulos.

#### Layout
- `css/layout/page.css`: fundo pautado, `.container`, grid do `main` e responsividade.
- `css/layout/header.css`: cabeçalho, marca, ações e comportamento em telas pequenas.

#### Componentes
- `css/components/icons.css`: sprite SVG e dimensões/traços dos ícones.
- `css/components/buttons.css`: estilo-base e variações de botões (`primario`, `perigo`, `btn-icone`, `pequeno`, `grande`).
- `css/components/forms.css`: campos, inputs, selects, textarea, checkbox e foco.
- `css/components/badges.css`: selos e chips, inclusive prioridade/status.
- `css/components/alert.css`: avisos, mensagens, erros, sucesso e bloco de nota.
- `css/components/progress.css`: aparência de `<progress>`.
- `css/components/accordion.css`: painel `<details>` e `<summary>`.
- `css/components/dialog.css`: diálogos, cabeçalho/corpo/rodapé, backdrop, animação e layout mobile.

#### Seções
- `css/sections/resumo.css`: cartões estatísticos do resumo.
- `css/sections/filtros.css`: busca e filtros responsivos.
- `css/sections/lista.css`: cartões de matérias, prioridade e estado completo.
- `css/sections/modal-materia.css`: formulário, geração de aula e módulos.
- `css/sections/modal-importar.css`: etapas do fluxo de importação.
- `css/sections/leitor.css`: leitor em tela cheia, temas claro/escuro/sépia, barras, sumário, biblioteca, cards de livros e estilos da área de anotações. O CSS dessa seção fornece tokens usados por `Leitor.css()`.

## 6. Fluxos principais do sistema

### 6.1 CRUD de matérias
- Leitura: `Api.listar()` → `materias` → `UI.resumo()`/`filtrar()` → cartões.
- Criação: formulário dinâmico `UI.formulario(null)` → validação no `app.js` → `Api.criar(dados)`.
- Edição: cartão → `abrir(item)` → formulário → `Api.atualizar(nomeAnterior,dados)`.
- Exclusão: confirmação → `Api.remover(nome)`.
- Atualização pós-ação: `carregar()` refaz a listagem.

### 6.2 Modelo de matéria (inferido dos campos efetivamente usados)
- `Matéria`: nome, obrigatório no frontend.
- `MÓDULO 1` a `MÓDULO 18`: texto de conteúdo de cada módulo.
- `CONCLUÍDO 1` a `CONCLUÍDO 18`: valores tratados como boolean/string boolean.
- `Tópico atual`: número do módulo selecionado, armazenado como valor de formulário.
- `Prova`: `ENEM`, `Ambos`, `Concurso`.
- `Prioridade`: `Alta`, `Média`, `Baixa`.
- `Status`: `Não iniciado`, `Estudando`.
- Não há esquema de planilha no repositório; tipos efetivos no Sheets não confirmados.

### 6.3 Regras de progresso
- Total de módulos: número de campos `MÓDULO N` com texto não vazio.
- Concluídos: número de checkboxes cujo valor passa em `marcado`.
- O status `Estudando` e prioridade `Alta` são usados em resumos/filtros, mas não há transição automática de status identificada ao marcar um módulo.
- Marcar o tópico atual como concluído seleciona o próximo módulo posterior que tenha texto e não esteja concluído.
- O botão “Estudar agora” seleciona o módulo e rola a tela até a área de geração da aula.

### 6.4 Regras do parser/importação
- Só módulos de 1 a 18 são aceitos.
- Cada texto de módulo deve ter no máximo 50.000 caracteres.
- O parser reconhece cabeçalho `MÓDULO N` isolado em uma linha, com variações de Markdown e separadores.
- O parser interrompe ao encontrar “Verificação de cobertura” ou “Continua no módulo”.
- Na importação de uma matéria existente, os módulos não recebidos são preservados.
- Para matéria nova, os módulos concluídos são inicializados como `false`; prioridade `Média`, status `Não iniciado`.
- A prova é derivada de ocorrências `Onde cai: ...` encontradas no conteúdo quando a regex reconhece valores.
- A importação exige confirmação antes de persistir.

### 6.5 Dados de leitura e anotações
- Metadados locais e Blobs são separados em dois object stores IndexedDB.
- ID de livro local: combinação de nome, tamanho e `lastModified`; ID remoto local: `drive:` + ID do arquivo Drive.
- Posição: índice do capítulo e fração de rolagem.
- Anotação: ID, tipo (`marcador` ou `grifo`), caminho do capítulo, texto, nota, cor, modificação e campos de localização (offsets/rolagem/contexto).
- Exclusão de anotação não remove imediatamente o registro: marca `apagado`, permitindo mesclagem.
- A resolução de conflito é “última modificação vence” comparando `mod` (timestamp).
- Os dados são incorporados no próprio EPUB para permitir transporte/download.

## 7. Regras de negócio

1. Uma matéria não pode ter nome vazio no frontend.
2. O frontend impede nomes duplicados sem diferenciar maiúsculas/minúsculas ao criar/renomear.
3. Existem no máximo 18 campos de módulo.
4. Os valores de enumeração são os definidos em `config.js`.
5. A busca considera nome da matéria e conteúdo dos módulos, não os demais campos.
6. Os filtros são combinados (AND) e usam igualdade exata.
7. Progresso usa módulos com conteúdo como denominador; campos vazios não contam.
8. O campo de tópico atual é atualizado para o próximo módulo pendente apenas quando o checkbox marcado corresponde ao atual.
9. Importação de resposta de IA atualiza/cria matéria; módulos ausentes permanecem como estavam em uma matéria existente.
10. A geração de mapa/aula é mediada manualmente por copiar/colar prompts; não existe integração direta com provedor de IA.
11. Abertura de EPUB valida a leitura da estrutura ZIP/OPF/spine pelo parser; não há validação formal completa de conformidade EPUB.
12. Marcadores/grifos/notas são persistidos localmente e serializados no EPUB; sincronização Drive requer configuração da API.
13. O frontend não apresenta autenticação de usuário própria. A proteção observada para API é um token enviado no corpo da requisição; a validação do token no backend não está disponível para inspeção.

## 8. Modelos, tabelas, coleções e estruturas de dados

### 8.1 Google Sheets (contrato do cliente)
- Uma linha/registro por matéria é sugerida pelo uso de `Matéria` como chave de `atualizar`/`remover`, mas o formato real não está confirmado sem Apps Script.
- Colunas/nomes conhecidos estão em `CAMPOS` e `ENUMS`.
- O cliente espera `Api.listar()` retornar array de objetos com propriedades correspondentes aos nomes de coluna.
- O cliente não define ID imutável para matéria; atualização/exclusão usam o nome da matéria.

### 8.2 IndexedDB
- Banco: `planoEstudos.leitor`, versão 1.
- Store `livros`, chave `id`: metadados, como `titulo`, `autor`, `total`, `posicao`, `anotacoes`, `driveId`, `origem`, `pendente`, `lidoEm`, `adicionadoEm`.
- Store `arquivos`, chave `id`: `{id, blob}`.
- O formato exato de metadados é construído no leitor; não há tipagem formal.

### 8.3 Anotações no EPUB
- Arquivo `META-INF/anotacoes.json`.
- JSON gravado como `{ "versao": 1, "itens": [...] }`.
- Grifos também podem ser gravados nos documentos XHTML como `<mark data-plano data-id data-cor>`.
- Campos reconhecidos pelo código incluem `id`, `mod`, `tipo`, `capitulo`, `nota`, `cor`, `apagado`, `texto`, `inicio`, `fim`, `antes`, `rolagem`.
- Não há esquema de validação completo ou migração de versões.

## 9. APIs e integrações

### 9.1 API Web do Google Apps Script
- URL e token configurados pelo usuário no diálogo; armazenados no `localStorage` sob `planoEstudos.api`.
- Requisição: `POST`, `Content-Type: text/plain;charset=utf-8`, corpo JSON `{token, action, ...extra}`.
- Resposta presumida: `{ok:true,data:...}`; erro: `{ok:false,error:...}`.
- Ações enviadas pelo cliente:
  - `listar`
  - `criar` com `dados`
  - `atualizar` com `materia` e `dados`
  - `remover` com `materia`
  - `epub_listar`
  - `epub_enviar` com `nome`, `mimeType`, `base64`
  - `epub_atualizar` com `fileId`, `base64`
  - `epub_baixar` com `fileId`
- O servidor e suas regras não estão incluídos. Métodos HTTP, autorização real, validação de token, limites, tratamento de duplicidade e formatos de erro além do que o cliente presume precisam ser confirmados no Apps Script implantado.

### 9.2 Google Drive
- O cliente usa as ações EPUB do Apps Script para listar, enviar, baixar e atualizar EPUBs.
- Listagem remota espera objetos com `id`, `name` e possivelmente `modifiedTime`.
- Download espera `{base64}`.
- Upload pode retornar `id` ou `fileId`; no fluxo de notas, se não vier, o cliente procura pelo nome e escolhe o mais recente.
- Não há SDK do Google Drive no frontend; toda integração é intermediada pela API configurada.

### 9.3 Google Fonts
- `index.html` carrega fontes remotas Google Fonts. A interface mantém famílias de fallback no CSS.
- A disponibilidade offline e a política de privacidade/rede não foram verificadas.

## 10. Configurações e dependências

- Não há `package.json`, lockfile, configuração de bundler ou dependências npm.
- Requisitos de navegador observáveis: JavaScript moderno (optional chaining, nullish assignment, async/await, `String.replaceAll` não foi identificado), IndexedDB, `crypto.randomUUID`, Clipboard API (com fallback legado), File/Blob, `DecompressionStream` com `deflate-raw`, DOMParser, XMLSerializer, `fetch`, `localStorage`, `URL.createObjectURL`, `<dialog>`, `iframe.srcdoc` e eventos de drag-and-drop.
- `DecompressionStream('deflate-raw')` pode variar entre navegadores/versões; não há fallback implementado.
- Configuração API persistida em `localStorage`: `planoEstudos.api` com `url` e `token`.
- Preferências do leitor em `localStorage`: `planoEstudos.leitor` com `tamanho` e `tema`.
- Personalizações dos prompts em `localStorage`: `planoEstudos.prompts.v1`; os padrões ficam em `prompts/*.json`.
- Tema do leitor: `auto`, `claro`, `escuro`, `sepia`; tamanho da fonte limitado entre 80% e 200%, incremento/decremento de 10%.
- CSS principal: `css/main.css`; `css/style.css` não está referenciado na página principal.
- A aplicação deve ser servida por HTTP (localhost ou hospedagem), pois os prompts são carregados via `fetch` de `prompts/`; abrir `index.html` diretamente por `file://` não atende a esse carregamento. O README documenta `python -m http.server 8000`.

## 11. Pontos críticos e cuidados para manutenção

1. **Ordem dos scripts:** scripts são globais e dependem da ordem no fim de `index.html`. Reordenar pode gerar `ReferenceError` ou inicialização prematura.
2. **Contrato da planilha:** `CAMPOS` define nomes de colunas usados em várias áreas. Alterar exige compatibilidade com a planilha e backend Apps Script.
3. **Backend ausente:** não modificar suposições sobre `action`, payload, token ou resposta sem obter o código Apps Script ou documentação atual do endpoint.
4. **Token em localStorage:** token é armazenado em texto acessível ao JavaScript da origem. Avaliar risco XSS e política de acesso; não inserir logs ou expor o valor.
5. **Chave por nome:** atualização/exclusão usam nome da matéria, e não ID estável. Renomeações/duplicidades e concorrência devem ser avaliadas no backend.
6. **Sanitização EPUB:** `Epub.capitulo()` remove scripts e atributos de evento, mas qualquer mudança no tratamento de HTML/XHTML deve ser revisada como superfície de segurança. O iframe sandbox não permite scripts, mas permite same-origin.
7. **ZIP simplificado:** `Zip` não é uma biblioteca ZIP geral. Mudanças no gravador podem invalidar EPUBs; validar `mimetype` como primeira entrada e sem compressão, diretório central, CRC, flags e compatibilidade com leitores reais.
8. **Conformidade EPUB:** parser tolera XML inválido em um caso específico, usa `spine` e navegação; não há validador EPUB oficial integrado.
9. **Sincronização concorrente:** `Notas.sincronizar` serializa chamadas em `fila` e faz merge por timestamp; mudanças na política de merge podem causar perda de anotação entre dispositivos.
10. **Tombstones:** não remover fisicamente itens apagados sem rever sincronização, pois `apagado` é necessário para propagar exclusões.
11. **ID de arquivo local:** nome+tamanho+lastModified pode colidir para arquivos distintos ou mudar após cópia/edição. Rever antes de mudar identificação.
12. **IndexedDB:** versão fixa 1; alteração de stores/estrutura exige migração `onupgradeneeded` e estratégia para dados existentes.
13. **Persistência de posição:** posição é fração de rolagem, não offset semântico; alteração de layout/conteúdo pode mudar a localização restaurada.
14. **Referências DOM:** `ui.js`, `app.js`, `leitor.js`, `notas.js` acessam muitos IDs diretamente. Alterações em `index.html` devem buscar referências por ID no JS.
15. **CSS ativo:** a árvore `css/main.css` é efetiva. Não assumir que `css/style.css` controla a página.
16. **Parser de módulos:** cabeçalhos e marcadores de término são convenções textuais; mudanças no prompt de IA devem permanecer compatíveis com `separarModulos`.
17. **Limite de célula:** limite 50.000 está codificado no cliente e atribuído ao Google Sheets; validar com a API/planilha antes de alterá-lo.
18. **Sem testes automatizados:** não há testes no ZIP. Alterações precisam de validação manual ou criação de testes apropriados.
19. **Dependências de navegador:** APIs como `DecompressionStream` e `crypto.randomUUID` podem restringir navegadores suportados; não há matriz de compatibilidade.
20. **Acessibilidade e responsividade:** há rótulos/ARIA e regras mobile, mas alterações de diálogos, foco, iframe e painéis devem ser testadas em teclado e telas estreitas.

## 12. Limitações, dúvidas e inconsistências identificadas

- O código-fonte do Google Apps Script está ausente/ignorado. Não foi possível confirmar estrutura da planilha, implantação, autenticação, permissões, endpoints reais ou regras server-side.
- O projeto não inclui arquivo de configuração de hospedagem, instruções de instalação, dependências ou ambiente de desenvolvimento.
- Não há testes automatizados, dados de exemplo ou evidência de testes manuais.
- `README.md` não contém documentação útil além do título.
- `css/style.css` parece legado/alternativo, pois não é importado pela página principal; uso externo não pode ser descartado.
- A aplicação exige configuração manual de URL e token para os recursos de planilha/Drive; não há valores padrão no código.
- O código assume que o serviço devolve formatos específicos. Esses contratos não foram verificados contra servidor.
- Não foi possível confirmar o nome, a estrutura ou a quantidade de abas da planilha.
- Não foi possível confirmar se o backend grava os campos de módulo/conclusão com os mesmos nomes e tipos.
- Não foi executado validador EPUB, teste de navegador, teste de integração ou teste contra Google Apps Script.
- A análise foi estática e cobre todos os arquivos textuais do ZIP; comportamento em execução e integração real permanecem não confirmados.

## 13. Mapa de tarefas

| Tipo de tarefa | Arquivos inicialmente relevantes | Dependências/impactos a conferir |
|---|---|---|
| Alteração visual geral | `index.html`, `css/main.css`, `css/base/*`, `css/layout/*`, `css/components/*` | IDs/classes consumidos por JS; responsividade e foco |
| Cartões/lista/resumo | `js/ui.js`, `js/app.js`, `css/sections/lista.css`, `css/sections/resumo.css` | `CAMPOS`, `ENUMS`, cálculo de progresso |
| Formulário de matéria/módulos | `index.html`, `js/ui.js`, `js/app.js`, `js/config.js`, `css/sections/modal-materia.css` | colunas do Sheets, checkboxes, seletor de tópico atual |
| Regras de cadastro/duplicidade | `js/app.js`, `js/api.js`, `js/config.js` | Apps Script ausente; chave pelo nome |
| Gerenciador de prompts | `prompts.html`, `js/gerenciador-prompts.js`, `js/prompt.js`, `prompts/*.json`, `css/sections/prompts.css` | chave `planoEstudos.prompts.v1`, variáveis `{{...}}`, importação/exportação |
| Prompt de mapa | `js/prompt.js`, `js/importar.js`, `prompts/mapa-estudos.json` | texto gerado deve continuar compatível com parser |
| Parser/importação de mapa | `js/parser.js`, `js/importar.js`, `js/config.js`, `js/api.js` | cabeçalhos `MÓDULO N`, limite 50.000, preservação de módulos existentes |
| Prompt de aula EPUB | `js/prompt.js`, `js/ui.js`, `prompts/geracao-aulas.json` | botão apenas copia prompt; não produz arquivo |
| Leitura/compatibilidade EPUB | `js/epub.js`, `js/zip.js`, `js/leitor.js` | ZIP/OPF/spine/nav, sanitização, iframe, recursos |
| Biblioteca local | `js/biblioteca.js`, `js/leitor.js` | IndexedDB schema versão 1, IDs e Blobs |
| Grifos e notas | `js/notas.js`, `js/anotacoes.js`, `js/leitor.js`, `index.html`, `css/sections/leitor.css` | formato `anotacoes.json`, offsets, tombstones, DOM do capítulo |
| Sincronização Drive | `js/api.js`, `js/notas.js`, `js/leitor.js`, `js/anotacoes.js` | Apps Script ausente, base64, IDs remotos, merge |
| Configuração/API | `index.html`, `js/app.js`, `js/api.js`, `js/config.js` | token em localStorage, CORS, contrato do Apps Script |
| Persistência de preferências | `js/leitor.js`, `js/config.js` | chaves de localStorage e compatibilidade |
| Correção de erro | arquivo apontado pelo erro + chamadores; frequentemente `js/app.js`, `js/api.js`, `js/leitor.js` | seguir chamadas assíncronas, erros engolidos e status UI |
| CSS legado | `css/style.css` | verificar referências externas antes de alterar/remover |
| Mudança de estrutura da página | `index.html`, scripts que usam `$()`, CSS da seção | IDs, ordem dos scripts, aria e foco |

Este mapa é ponto de partida, não autorização para editar sem conferir o código atual e as dependências.

## 14. Procedimento obrigatório para futuras alterações

1. Entender a solicitação e os critérios de aceitação.
2. Ler este contexto.
3. Identificar os arquivos diretamente envolvidos usando o mapa de tarefas.
4. Solicitar apenas os arquivos necessários que não estejam disponíveis.
5. Examinar integralmente os arquivos adicionais relevantes.
6. Rastrear chamadas, referências de IDs, importações (ordem dos scripts), estruturas compartilhadas, persistência e efeitos colaterais.
7. Confirmar contratos externos; se o Apps Script for necessário, solicitar os arquivos `.gs` ou documentação atualizada.
8. Implementar somente o escopo pedido, preservando comportamento não relacionado.
9. Validar com verificações estáticas, testes automatizados se existirem e testes manuais adequados. Registrar exatamente o que foi executado.
10. Atualizar este contexto quando código/arquitetura/fluxos/regras mudarem.
11. Gerar ZIP apenas com arquivos criados/alterados, mantendo caminhos relativos, no padrão `[NOME_DO_PROJETO]_Arquivos atualizados.zip`.
12. Informar arquivos alterados, validações realizadas e limitações restantes.

## 15. Histórico de atualização do contexto

### 15/12/2026
- Criado `Contexto_do_Projeto.md` a partir de `Plano-de-estudos.zip`.
- Inventariados e avaliados os 37 arquivos presentes (44 entradas incluindo diretórios).
- Reanalisados: HTML principal, todos os arquivos JS, toda a árvore CSS, `.gitignore` e `README.md`.
- Nenhum arquivo-fonte foi modificado.
- Nenhum teste automatizado, teste de navegador, integração com Apps Script ou validação EPUB foi executado.
- Pendência externa principal: obter o backend Apps Script e, se necessário, detalhes da planilha/implantação para documentar o contrato completo.


## 16. Atualização de arquitetura — gerenciador de prompts

### 15/12/2026
- Criada a página `prompts.html`, com editor de texto bruto, biblioteca, duplicação, criação, restauração e importação/exportação JSON.
- Movidos os textos-base de `js/prompt.js` para `prompts/mapa-estudos.json` e `prompts/geracao-aulas.json`, com índice em `prompts/manifest.json`.
- `montarPrompt` e `montarPromptAula` passaram a ser assíncronas e carregam os JSON-base via `fetch`; os dois chamadores (`js/importar.js` e `js/ui.js`) aguardam o carregamento.
- Personalizações são guardadas em `localStorage[planoEstudos.prompts.v1]`. Para transportar alterações entre navegadores/origens, usar Exportar JSON e Importar JSON. Os arquivos JSON versionados continuam como padrões distribuídos com o projeto.
- O projeto precisa ser servido por HTTP, inclusive em localhost; `file://` não suporta o carregamento dos JSON-base por `fetch` de forma confiável.
