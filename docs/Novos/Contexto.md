# CONTEXTO TÉCNICO — PLANO DE ESTUDOS

## 1. Finalidade deste documento

Este documento é o mapa central da arquitetura e do desenvolvimento do projeto Plano de Estudos.

Sua finalidade é permitir que uma IA compreenda a organização geral do sistema, identifique os módulos envolvidos em uma solicitação e localize os arquivos que precisam ser consultados antes de realizar alterações.

Ele registra:

- Arquitetura geral;
- Decisões técnicas;
- Organização dos módulos;
- Fluxos funcionais;
- Estruturas de dados;
- Integrações;
- Contratos entre módulos;
- Dependências gerais;
- Estado do desenvolvimento;
- Organização dos lotes;
- Localização da documentação especializada.

O mapeamento detalhado de JavaScript e CSS fica separado em documentos próprios.

## 2. Documentação do projeto

Os documentos devem ser lidos conforme sua finalidade.

| Documento | Responsabilidade |
|---|---|
| `OBJETIVO.md` | Define o que o produto deve fazer |
| `CONTEXTO.md` | Define a arquitetura geral e o estado do projeto |
| `CONTEXTO-JS.md` | Mapeamento detalhado do JavaScript |
| `CONTEXTO-CSS.md` | Mapeamento detalhado do CSS |
| `PROMPT_DESENVOLVIMENTO.md` | Define como a IA deve trabalhar |

### 2.1. Hierarquia das informações

Utilize as seguintes referências:

1. `OBJETIVO.md`: determina o comportamento esperado do produto.
2. `CONTEXTO.md`: determina a arquitetura, os contratos e as decisões técnicas gerais.
3. `CONTEXTO-JS.md`: determina o mapeamento documentado do JavaScript.
4. `CONTEXTO-CSS.md`: determina o mapeamento documentado do CSS.
5. Código-fonte atual: demonstra o que está efetivamente implementado.
6. `PROMPT_DESENVOLVIMENTO.md`: determina o procedimento de trabalho.

O código-fonte é a referência definitiva da implementação.

A documentação representa o conhecimento técnico organizado e deve permanecer sincronizada com o código.

Se houver divergências que possam alterar comportamento, arquitetura, dados ou contratos, a IA deverá apresentar o conflito antes de decidir.

## 3. Características técnicas gerais

Arquitetura planejada:

- HTML5;
- CSS3;
- JavaScript puro;
- ES Modules;
- Sem framework;
- Sem processo de build;
- Bibliotecas externas via CDN, com versões fixas;
- Interface em português brasileiro;
- Layout responsivo;
- Navegação por teclado.

Execução:

- Servidor local, como `npx serve` ou Live Server;
- Hospedagem estática.

A execução por `file://` não é suportada devido ao carregamento de módulos e recursos por `fetch`.

Bibliotecas previstas:

- PDF.js;
- epub.js;
- JSZip;
- marked;
- DOMPurify.

As versões efetivamente utilizadas devem ser registradas quando confirmadas nos arquivos do projeto.

### 3.1. Padrões de nomenclatura

- Nomes de funções e variáveis em português, sempre que aplicável.
- Arquivos em kebab-case.
- Responsabilidades separadas por módulo.
- Evitar arquivos excessivamente grandes.
- Meta de aproximadamente 200 linhas por arquivo, sem fragmentar artificialmente implementações.

## 4. Arquitetura geral

A organização planejada segue esta separação:

```text
plano-de-estudos/
├── index.html
├── mapa.html
├── prompts.html
├── ler.html
├── leitor-pdf.html
├── leitor-epub.html
├── leitor-md.html
│
├── css/
│   ├── global.css
│   ├── base/
│   ├── components/
│   ├── layout/
│   └── pages/
│
├── js/
│   ├── core/
│   ├── data/
│   ├── features/
│   ├── pages/
│   ├── reader/
│   └── ui/
│
├── prompts/
│
├── apps-script/
│
└── docs/
    ├── OBJETIVO.md
    ├── CONTEXTO.md
    ├── CONTEXTO-JS.md
    ├── CONTEXTO-CSS.md
    └── PROMPT_DESENVOLVIMENTO.md
```

Esta estrutura representa a organização arquitetural planejada. A existência e o estado de cada arquivo devem ser conferidos no código-fonte atual.

## 5. Responsabilidades das camadas

### 5.1. Core

Responsável pelos recursos fundamentais compartilhados pela aplicação:

- Constantes;
- Utilitários;
- Identificadores;
- Datas;
- Formatação;
- Sanitização;
- Comunicação por eventos internos.

Não deve conter regras específicas de páginas ou funcionalidades.

### 5.2. Data

Responsável pela persistência e pelo acesso aos dados:

- Modelo de dados;
- Validação;
- Armazenamento local;
- IndexedDB;
- Backup JSON;
- Google Drive;
- Google Sheets;
- Sincronização;
- Repositório central.

As telas e funcionalidades devem acessar os dados por meio de `data/repositorio.js`, respeitando os contratos existentes.

### 5.3. UI

Responsável pelos componentes compartilhados de interface:

- Navegação;
- Modais;
- Avisos;
- Notificações;
- Tema;
- Fonte;
- Configuração da origem dos dados.

### 5.4. Features

Responsável pelas funcionalidades específicas do produto:

- Matérias;
- Módulos;
- Importação de mapas;
- Construção de prompts;
- Biblioteca;
- Importação de arquivos;
- Anotações;
- Exportação de materiais.

### 5.5. Pages

Responsável por inicializar e orquestrar cada tela.

As páginas devem conectar os componentes, as funcionalidades e o repositório, sem assumir responsabilidades que pertencem às demais camadas.

### 5.6. Reader

Responsável pela estrutura compartilhada de leitura e pelos motores específicos de cada formato:

- Leitor-base;
- Motor PDF;
- Motor EPUB;
- Motor Markdown.

Os motores devem respeitar um contrato comum de integração com o leitor-base.

## 6. Regras arquiteturais

1. Fluxo de dependência planejado: `pages → features/reader → ui → data → core`, respeitando as dependências específicas e sem permitir dependências no sentido inverso.
2. Telas e funcionalidades acessam dados somente por `data/repositorio.js`.
3. HTML não deve conter CSS ou JavaScript inline.
4. Cada página deverá carregar os estilos globais, os estilos específicos e seu script principal.
5. Textos vindos do usuário, de IA ou de arquivos devem ser tratados com os mecanismos de escape ou sanitização adequados.
6. Nenhum segredo deverá ficar no código-fonte.
7. Client ID do Google e configurações de integração devem ser fornecidos por mecanismos de configuração.
8. Toda ação deverá apresentar retorno visível de carregamento, sucesso ou erro.
9. Não criar dependências circulares.
10. Não duplicar responsabilidades entre módulos.
11. Preservar contratos existentes.
12. Não considerar uma funcionalidade concluída apenas porque sua interface foi criada.

Se a implementação atual divergir dessas regras, registrar a divergência. Não realizar uma refatoração automática para adequar o código ao planejamento.

## 7. Identidade visual

Conceito central: **mesa de estudo com marca-texto**.

O progresso deverá ser representado visualmente por uma trilha de segmentos, um por módulo, preenchidos como grifos.

### 7.1. Tokens visuais planejados

| Token | Valor claro | Utilização |
|---|---|---|
| `--fundo` | `#F3F5F7` | Fundo da página |
| `--superficie` | `#FFFFFF` | Painéis |
| `--tinta` | `#17213A` | Texto |
| `--caneta` | `#2747D9` | Ações e links |
| `--grifo` | `#FFE24A` | Progresso e destaque |
| `--ok` | `#1E8A5F` | Concluído |
| `--alerta` | `#C7364A` | Urgência e exclusão |

Fontes planejadas:

- Bricolage Grotesque para títulos;
- Atkinson Hyperlegible para textos.

Diretrizes:

- Listas preferencialmente em linhas, não em grades de cartões;
- Alinhamento à esquerda;
- Animações somente em resposta a ações, além da animação de entrada da home;
- No celular, menu inferior;
- Modais em uma coluna;
- Sumário e anotações em gavetas.

Os valores efetivamente utilizados devem ser conferidos no `CONTEXTO-CSS.md`.

## 8. Fluxos principais do sistema

### 8.1. Primeiro acesso

A aplicação deverá verificar se existe uma fonte de dados configurada.

Sem configuração, deverá permitir escolher entre:

- Local;
- Google Drive;
- Planilha.

O backup JSON deverá permitir importação e exportação independentemente da fonte selecionada.

### 8.2. Fonte global e por tela

Planejamento:

- Fonte global armazenada no LocalStorage;
- Alteração temporária por tela armazenada no SessionStorage;
- Identificação visual quando a tela estiver utilizando uma fonte diferente da global.

### 8.3. Criação e importação de mapa

Fluxo esperado:

1. Criar uma matéria com suas configurações.
2. Montar e copiar o prompt do mapa.
3. Receber a resposta da IA externamente.
4. Inserir a resposta na aplicação.
5. Validar a estrutura.
6. Exibir prévia editável.
7. Confirmar a importação.
8. Persistir os dados.

Um erro de estrutura deverá ser apresentado sem apagar o texto recebido.

Ao reimportar, o sistema deverá preservar módulos concluídos quando houver correspondência segura.

### 8.4. Estudo de um módulo

1. Selecionar o módulo atual.
2. Gerar o prompt de conteúdo.
3. Copiar o prompt.
4. Utilizar uma ferramenta externa de IA.
5. Importar o material gerado.
6. Vincular o material à matéria e ao módulo.
7. Abrir o material no leitor correspondente.

No formato guiado, o estudo acontece diretamente na conversa com a ferramenta externa, sem exigir arquivo.

### 8.5. Conclusão dos módulos

- Marcar um módulo como concluído atualiza o progresso.
- O progresso é calculado pela relação entre módulos concluídos e total de módulos.
- O próximo módulo pendente pode ser sugerido.
- O usuário pode estudar fora da ordem.
- Todos os módulos concluídos podem sugerir o status "Finalizado".

A posição atual de estudo não deve ser confundida com a conclusão do módulo.

### 8.6. Sincronização

Planejamento:

- Salvar primeiro localmente;
- Enviar para a fonte externa;
- Quando offline, adicionar à fila;
- Em conflitos, considerar o `atualizadoEm` mais recente, item a item;
- Representar exclusões por `removido: true`.

## 9. Modelo de dados geral

Estrutura planejada:

```json
{
  "versao": 1,
  "atualizadoEm": "ISO",
  "materias": [
    {
      "id": "",
      "nome": "",
      "prioridade": "media",
      "dificuldade": "base-fraca",
      "tipoProva": "enem",
      "status": "pendente",
      "moduloAtualId": null,
      "atualizadoEm": "ISO",
      "removido": false,
      "modulos": [
        {
          "id": "",
          "ordem": 1,
          "titulo": "",
          "topicos": [""],
          "concluido": false
        }
      ]
    }
  ],
  "materiais": [
    {
      "id": "",
      "materiaId": "",
      "moduloId": "",
      "nome": "",
      "tipo": "pdf|epub|md",
      "origem": "local|drive",
      "driveId": null,
      "posicao": "",
      "percentual": 0,
      "atualizadoEm": "ISO",
      "removido": false
    }
  ],
  "anotacoes": [
    {
      "id": "",
      "materialId": "",
      "tipo": "grifo|marcador|nota",
      "cor": "amarelo",
      "ancora": {},
      "trecho": "",
      "nota": "",
      "atualizadoEm": "ISO",
      "removido": false
    }
  ]
}
```

### 9.1. Valores controlados

Prioridade:

- baixa;
- media;
- alta;
- urgente.

Dificuldade:

- base-fraca;
- muita-dificuldade;
- pouca-dificuldade;
- base-forte.

Tipo de prova:

- enem;
- faculdade;
- concursos;
- enem-faculdade;
- enem-concursos;
- faculdade-concursos;
- todos.

Status:

- iniciado;
- estudando;
- pausado;
- pendente;
- cancelado;
- finalizado.

Formato:

- epub;
- pdf;
- markdown;
- guiado.

### 9.2. Âncoras dos leitores

- PDF: `{pagina, retangulos}`;
- EPUB: `{cfi}`;
- Markdown: `{bloco, inicio, fim}`.

Essas estruturas são contratos planejados. A implementação efetiva deve ser conferida nos arquivos correspondentes.

## 10. Armazenamento

| Informação | Armazenamento local | Google Drive | Planilha |
|---|---|---|---|
| Matérias e módulos | localStorage | `plano.json` | Sim |
| Arquivos | IndexedDB | Pasta `materiais/` | Não |
| Anotações | IndexedDB | `anotacoes.json` | Não |
| Configurações e prompts editados | localStorage | Não | Não |

Chaves planejadas:

- `pe:banco`;
- `pe:config`;
- `pe:prompts`.

A implementação e os nomes reais das chaves deverão ser conferidos no `CONTEXTO-JS.md`.

## 11. Integrações externas

### 11.1. Google Drive

Planejamento:

- Autenticação por Google Identity Services;
- Escopo `drive.file`;
- Criação da pasta "Plano de Estudos";
- Armazenamento do arquivo principal e dos materiais;
- Envio e recuperação de materiais.

Com o escopo `drive.file`, o aplicativo acessa arquivos criados por ele ou abertos pelo usuário por meio do próprio aplicativo. Arquivos adicionados manualmente ao Drive não devem ser presumidos como automaticamente disponíveis.

Exige Client ID e origem autorizada no Google Cloud.

### 11.2. Google Sheets

Integração planejada por Apps Script publicado como Web App.

Contrato previsto:

- GET para obter o banco;
- POST para enviar operações;
- `Content-Type: text/plain`;
- Uma linha por matéria.

Colunas planejadas:

- ID;
- Matéria;
- Prova;
- Prioridade;
- Dificuldade;
- Status;
- Módulo atual;
- AtualizadoEm;
- Dados, contendo o JSON dos módulos.

O script deverá exigir uma chave configurada nas propriedades do Apps Script.

URL e chave não devem ser incluídas no repositório.

A semântica efetiva da API deverá ser confirmada no código do cliente e no Apps Script.

### 11.3. Inteligência artificial

A aplicação prepara e organiza prompts para ferramentas externas.

Não presumir que exista chamada direta a provedores de IA.

A cópia de um prompt não significa que o conteúdo foi gerado pela aplicação.

## 12. Documentação especializada

Os documentos especializados concentram os detalhes técnicos que não devem ser duplicados aqui.

### 12.1. CONTEXTO-JS.md

Responsável pelo mapeamento completo do JavaScript.

Deve conter:

- Inventário de todos os arquivos JavaScript;
- Responsabilidade individual de cada arquivo;
- Catálogo de funções;
- Objetivo de cada função;
- Parâmetros;
- Processamento;
- Retorno;
- Efeitos colaterais;
- Variáveis e estados relevantes;
- Eventos;
- Dependências;
- Relações entre funções;
- Fluxos de execução;
- Integrações.

Quando uma solicitação envolver JavaScript, utilizar esse documento para identificar os arquivos e as funções relevantes antes de solicitá-los.

### 12.2. CONTEXTO-CSS.md

Responsável pelo mapeamento completo do CSS.

Deve conter:

- Inventário de todos os arquivos CSS;
- Responsabilidade individual de cada arquivo;
- Catálogo de todas as classes;
- Catálogo de todos os IDs;
- Seletores de elementos;
- Seletores combinados;
- Pseudoclasses;
- Pseudoelementos;
- Propriedades;
- Variáveis CSS;
- Temas;
- Media queries;
- Animações;
- Transições;
- Relações com HTML e JavaScript, quando verificadas.

Quando uma solicitação envolver aparência, utilizar esse documento para localizar os seletores e os arquivos correspondentes.

### 12.3. CONTEXTO.md como índice

Este documento não deve duplicar o conteúdo integral dos documentos especializados.

Deve manter apenas:

- Visão arquitetural;
- Responsabilidades gerais;
- Fluxos;
- Contratos compartilhados;
- Estruturas de dados;
- Integrações;
- Estado do desenvolvimento;
- Referências para os mapeamentos detalhados.

## 13. Regras de atualização da documentação

Sempre que um arquivo for criado, alterado ou removido, avaliar quais documentos precisam ser atualizados.

### Alterações JavaScript

Atualizar `CONTEXTO-JS.md` quando houver mudanças em:

- Arquivos;
- Funções;
- Parâmetros;
- Retornos;
- Eventos;
- Variáveis;
- Dependências;
- Processamentos;
- Efeitos colaterais;
- Fluxos.

Atualizar `CONTEXTO.md` quando a mudança afetar arquitetura, contratos compartilhados, fluxos gerais ou estruturas de dados.

### Alterações CSS

Atualizar `CONTEXTO-CSS.md` quando houver mudanças em:

- Arquivos;
- Classes;
- IDs;
- Seletores;
- Propriedades;
- Variáveis;
- Temas;
- Responsividade;
- Animações.

Atualizar `CONTEXTO.md` somente quando houver mudança relevante na identidade visual ou nas diretrizes gerais de interface.

### Alterações funcionais

Atualizar `OBJETIVO.md` somente quando uma mudança no comportamento esperado do produto for aprovada.

Não alterar o objetivo automaticamente apenas porque uma implementação foi modificada.

## 14. Controle de tamanho dos documentos

Cada documento deverá permanecer preferencialmente abaixo de 700 linhas.

Quando um documento ultrapassar esse limite:

1. Identificar os assuntos que podem ser separados.
2. Criar documentos complementares específicos.
3. Manter no documento principal um índice atualizado.
4. Preservar todas as informações.
5. Evitar duplicações.

Exemplos:

```text
CONTEXTO.md

CONTEXTO-JS.md
CONTEXTO-JS-CORE.md
CONTEXTO-JS-DATA.md
CONTEXTO-JS-FEATURES.md
CONTEXTO-JS-PAGES.md
CONTEXTO-JS-READER.md
CONTEXTO-JS-UI.md

CONTEXTO-CSS.md
CONTEXTO-CSS-GLOBAL.md
CONTEXTO-CSS-COMPONENTES.md
CONTEXTO-CSS-PAGINAS.md
```

Os documentos complementares só deverão ser criados quando o volume justificar a divisão.

## 15. Estado e continuidade do desenvolvimento

O projeto foi originalmente planejado com:

- 68 arquivos;
- 23 lotes.

O registro original de desenvolvimento informa que os Lotes 1 a 7 foram confirmados como desenvolvidos e que o próximo lote previsto era o Lote 8.

**Atenção:** esse é o último estado registrado no documento de planejamento original, não uma confirmação automática do estado atual do código-fonte.

Antes de continuar o desenvolvimento, a IA deverá:

1. Conferir os arquivos disponíveis.
2. Comparar os arquivos reais com o inventário.
3. Conferir o checklist de lotes.
4. Identificar arquivos criados ou alterados posteriormente.
5. Conferir se existem novos registros de desenvolvimento.
6. Identificar o próximo lote realmente pendente.

Não assumir que o Lote 8 continua sendo o próximo sem essa conferência.

### 15.1. Histórico de desenvolvimento

O histórico de lotes deverá ser mantido de forma incremental.

Para cada lote, registrar:

- Data;
- Número e nome do lote;
- Status;
- Arquivos criados;
- Arquivos alterados;
- Resumo da implementação;
- Contratos afetados;
- Testes executados;
- Resultados;
- Pendências;
- Próximo lote.

Não apagar registros anteriores.

### 15.2. Estados dos arquivos

Utilizar os seguintes estados:

- `CRIADO`: arquivo implementado e entregue.
- `PARCIAL`: arquivo iniciado, mas ainda incompleto.
- `PENDENTE`: arquivo planejado, mas não implementado.
- `ALTERADO`: arquivo existente que recebeu modificações.
- `NÃO VERIFICADO`: não foi possível confirmar seu estado atual.

A existência de um arquivo não significa que sua funcionalidade esteja concluída.

## 16. Mapa geral de localização

| Área | Localização principal | Documentação complementar |
|---|---|---|
| Páginas | Arquivos HTML na raiz | CONTEXTO e mapeamentos JS/CSS |
| Estilos globais | `css/base/`, `css/global.css` | CONTEXTO-CSS |
| Componentes visuais | `css/components/` | CONTEXTO-CSS |
| Estilos de páginas | `css/pages/` | CONTEXTO-CSS |
| Núcleo | `js/core/` | CONTEXTO-JS |
| Persistência | `js/data/` | CONTEXTO-JS |
| Funcionalidades | `js/features/` | CONTEXTO-JS |
| Orquestração de páginas | `js/pages/` | CONTEXTO-JS |
| Leitores | `js/reader/` | CONTEXTO-JS |
| Interface compartilhada | `js/ui/` | CONTEXTO-JS |
| Templates de prompts | `prompts/` | CONTEXTO |
| Integração com planilhas | `apps-script/` | CONTEXTO |

A estrutura é um mapa de referência. A localização real deverá ser confirmada no projeto recebido.

## 17. Procedimento para futuras solicitações

Ao receber uma nova solicitação de desenvolvimento:

1. Ler `OBJETIVO.md` e `CONTEXTO.md`.
2. Identificar a funcionalidade envolvida.
3. Consultar `CONTEXTO-JS.md` e `CONTEXTO-CSS.md`, conforme necessário.
4. Identificar os arquivos diretamente relacionados.
5. Solicitar somente os arquivos indispensáveis que ainda não estejam disponíveis.
6. Examinar o código real antes de editar.
7. Rastrear dependências e efeitos colaterais.
8. Verificar contratos entre módulos.
9. Implementar apenas o escopo solicitado.
10. Preservar funcionalidades não relacionadas.
11. Validar o que for possível.
12. Atualizar os documentos afetados.
13. Registrar o resultado e as pendências.

Não solicitar todo o projeto quando os documentos permitirem localizar os arquivos necessários.

Se durante a análise surgir uma dependência indispensável não identificada anteriormente, solicitar somente o arquivo adicional correspondente, explicando o motivo.

## 18. Princípio final

Este documento deve funcionar como o mapa central do projeto.

`OBJETIVO.md` define o que deve ser construído.

`CONTEXTO.md` explica a organização geral da solução.

`CONTEXTO-JS.md` explica detalhadamente o comportamento do JavaScript.

`CONTEXTO-CSS.md` explica detalhadamente a estrutura dos estilos.

`PROMPT_DESENVOLVIMENTO.md` define como a IA deve trabalhar.

Todos os documentos devem evoluir junto com o código, sem duplicação desnecessária e sem apresentar informações não verificadas como fatos.

**A documentação deve permitir que uma nova IA compreenda o projeto, localize os arquivos necessários e dê continuidade ao desenvolvimento com o mínimo de solicitações adicionais ao usuário.**