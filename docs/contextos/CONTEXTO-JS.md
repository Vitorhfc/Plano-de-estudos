# CONTEXTO-JS

## Objetivo

Mapeamento simplificado das funções JavaScript do projeto.

Cada função apresenta:

- Arquivo de origem.
- Nome da função.
- Valor de entrada.
- Resumo de sua responsabilidade.
- Valor de saída.

## Informações da auditoria

- Pasta analisada: `C:\Users\39609\Downloads\ArquivosProjeto`
- Arquivos encontrados: 24
- Escopo: arquivos .js e suas subpastas.

---

## Arquivo: `js\core\constantes.js`

Nenhuma função identificada automaticamente.

---

## Arquivo: `js\core\eventos.js`

| Função | Valor de entrada | O que faz | Valor de saída |
|---|---|---|---|
| `ouvir` (linha 9) | nome, funcao | A função ouvir Registra ou manipula eventos; Processa informações e produz um valor de retorno. | () => canal.removeEventListener(nome, tratador) |
| `ouvir` (linha 9) | nome, funcao | A função ouvir Registra ou manipula eventos; Processa informações e produz um valor de retorno. | () => canal.removeEventListener(nome, tratador) |
| `emitir` (linha 16) | nome, detalhe = null | Executa a rotina emitir. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `emitir` (linha 16) | nome, detalhe = null | Executa a rotina emitir. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |

---

## Arquivo: `js\core\util.js`

| Função | Valor de entrada | O que faz | Valor de saída |
|---|---|---|---|
| `novoId` (linha 4) | Nenhum parâmetro identificado | A função novoId Processa informações e produz um valor de retorno. | globalThis.crypto.randomUUID(); `${Date.now().toString(16) |
| `novoId` (linha 4) | Nenhum parâmetro identificado | A função novoId Processa informações e produz um valor de retorno. | globalThis.crypto.randomUUID(); `${Date.now().toString(16) |
| `agora` (linha 12) | Nenhum parâmetro identificado | A função agora Processa informações e produz um valor de retorno. | new Date().toISOString() |
| `agora` (linha 12) | Nenhum parâmetro identificado | A função agora Processa informações e produz um valor de retorno. | new Date().toISOString() |
| `slug` (linha 17) | texto | A função slug Processa informações e produz um valor de retorno. | String(texto ?? '') |
| `slug` (linha 17) | texto | A função slug Processa informações e produz um valor de retorno. | String(texto ?? '') |

---

## Arquivo: `js\data\arquivo-json.js`

| Função | Valor de entrada | O que faz | Valor de saída |
|---|---|---|---|
| `baixar` (linha 8) | texto, nome | A função baixar Manipula elementos ou informações da interface; Executa operações programadas. | Sem retorno explícito identificado. |
| `baixar` (linha 8) | texto, nome | A função baixar Manipula elementos ou informações da interface; Executa operações programadas. | Sem retorno explícito identificado. |
| `exportarJSON` (linha 20) | Nenhum parâmetro identificado | A função exportarJSON Manipula dados armazenados no navegador; Processa informações e produz um valor de retorno; Converte ou manipula dados JSON; Possui tratamento ou disparo de erros. | nome |
| `exportarJSON` (linha 20) | Nenhum parâmetro identificado | A função exportarJSON Manipula dados armazenados no navegador; Processa informações e produz um valor de retorno; Converte ou manipula dados JSON; Possui tratamento ou disparo de erros. | nome |
| `catch` (linha 25) | erro | A função catch Manipula dados armazenados no navegador; Possui tratamento ou disparo de erros. | Sem retorno explícito identificado. |
| `importarJSON` (linha 36) | arquivo | A função importarJSON Processa informações e produz um valor de retorno; Converte ou manipula dados JSON; Possui tratamento ou disparo de erros. | banco |
| `importarJSON` (linha 36) | arquivo | A função importarJSON Processa informações e produz um valor de retorno; Converte ou manipula dados JSON; Possui tratamento ou disparo de erros. | Promise (async): banco |
| `if` (linha 38) | arquivo.size > TAMANHO_MAXIMO | A função if Possui tratamento ou disparo de erros. | Sem retorno explícito identificado. |
| `if` (linha 52) | !ok | A função if Possui tratamento ou disparo de erros. | Sem retorno explícito identificado. |

---

## Arquivo: `js\data\drive.js`

| Função | Valor de entrada | O que faz | Valor de saída |
|---|---|---|---|
| `falha` (linha 13) | mensagem, extras | A função falha Processa informações e produz um valor de retorno. | Object.assign(new Error(mensagem), extras) |
| `falha` (linha 13) | mensagem, extras | A função falha Processa informações e produz um valor de retorno. | Object.assign(new Error(mensagem), extras) |
| `pedir` (linha 17) | url, opcoes = {} | A função pedir Realiza comunicação com uma API ou serviço externo; Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | resposta |
| `pedir` (linha 17) | url, opcoes = {} | A função pedir Realiza comunicação com uma API ou serviço externo; Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | Promise (async): resposta |
| `buscar` (linha 42) | filtro | A função buscar Processa informações e produz um valor de retorno. | arquivos |
| `buscar` (linha 42) | filtro | A função buscar Processa informações e produz um valor de retorno. | Promise (async): arquivos |
| `acharOuCriarPasta` (linha 62) | nome, paiId | A função acharOuCriarPasta Processa informações e produz um valor de retorno; Converte ou manipula dados JSON. | achada.id; (await resposta.json()).id |
| `acharOuCriarPasta` (linha 62) | nome, paiId | A função acharOuCriarPasta Processa informações e produz um valor de retorno; Converte ou manipula dados JSON. | Promise (async): achada.id; (await resposta.json()).id |
| `garantirPasta` (linha 75) | Nenhum parâmetro identificado | A função garantirPasta Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | { raizId, materiaisId; pastas |
| `garantirPasta` (linha 75) | Nenhum parâmetro identificado | A função garantirPasta Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | { raizId, materiaisId; pastas |
| `gravar` (linha 88) | blob, metadados, id | A função gravar Processa informações e produz um valor de retorno; Converte ou manipula dados JSON; Possui tratamento ou disparo de erros. | Promise (async): (await pedir(destino, { method: 'PUT', body: blob |
| `gravar` (linha 88) | blob, metadados, id | A função gravar Processa informações e produz um valor de retorno; Converte ou manipula dados JSON; Possui tratamento ou disparo de erros. | (await pedir(destino, { method: 'PUT', body: blob |
| `lerJSON` (linha 100) | nome | A função lerJSON Processa informações e produz um valor de retorno; Converte ou manipula dados JSON; Possui tratamento ou disparo de erros. | Promise (async): null; JSON.parse(texto) |
| `lerJSON` (linha 100) | nome | A função lerJSON Processa informações e produz um valor de retorno; Converte ou manipula dados JSON; Possui tratamento ou disparo de erros. | null; JSON.parse(texto) |
| `salvarJSON` (linha 113) | nome, dados | A função salvarJSON Processa informações e produz um valor de retorno; Converte ou manipula dados JSON; Possui tratamento ou disparo de erros. | tarefa |
| `salvarJSON` (linha 113) | nome, dados | A função salvarJSON Processa informações e produz um valor de retorno; Converte ou manipula dados JSON; Possui tratamento ou disparo de erros. | tarefa |
| `resumir` (linha 127) | arquivo | A função resumir Processa informações e produz um valor de retorno. | { |
| `resumir` (linha 127) | arquivo | A função resumir Processa informações e produz um valor de retorno. | { |
| `listarMateriais` (linha 138) | Nenhum parâmetro identificado | A função listarMateriais Processa informações e produz um valor de retorno. | Promise (async): arquivos.filter((a) => Object.hasOwn(MIMES, extensao(a.name))).map(resumir) |
| `listarMateriais` (linha 138) | Nenhum parâmetro identificado | A função listarMateriais Processa informações e produz um valor de retorno. | arquivos.filter((a) => Object.hasOwn(MIMES, extensao(a.name))).map(resumir) |
| `enviarArquivo` (linha 144) | blob, nome | A função enviarArquivo Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | Promise (async): resumir(await gravar(blob, { name: nome, mimeType, parents: [materiaisId] |
| `enviarArquivo` (linha 144) | blob, nome | A função enviarArquivo Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | resumir(await gravar(blob, { name: nome, mimeType, parents: [materiaisId] |
| `baixarArquivo` (linha 151) | id | A função baixarArquivo Processa informações e produz um valor de retorno. | (await pedir(`${API |
| `baixarArquivo` (linha 151) | id | A função baixarArquivo Processa informações e produz um valor de retorno. | Promise (async): (await pedir(`${API |

---

## Arquivo: `js\data\drive-auth.js`

| Função | Valor de entrada | O que faz | Valor de saída |
|---|---|---|---|
| `carregarGIS` (linha 13) | Nenhum parâmetro identificado | A função carregarGIS Manipula elementos ou informações da interface; Processa informações e produz um valor de retorno. | Promise.resolve(); scriptCarregando |
| `carregarGIS` (linha 13) | Nenhum parâmetro identificado | A função carregarGIS Manipula elementos ou informações da interface; Processa informações e produz um valor de retorno. | Promise.resolve(); scriptCarregando |
| `pedirToken` (linha 30) | Nenhum parâmetro identificado | A função pedirToken Manipula elementos ou informações da interface; Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | new Promise((resolver, rejeitar) => {; Retorno sem expressão identificada |
| `pedirToken` (linha 30) | Nenhum parâmetro identificado | A função pedirToken Manipula elementos ou informações da interface; Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | Promise (async): new Promise((resolver, rejeitar) => {; Retorno sem expressão identificada |
| `entrar` (linha 58) | Nenhum parâmetro identificado | A função entrar Processa informações e produz um valor de retorno. | loginEmAndamento |
| `entrar` (linha 58) | Nenhum parâmetro identificado | A função entrar Processa informações e produz um valor de retorno. | loginEmAndamento |
| `obterToken` (linha 64) | Nenhum parâmetro identificado | A função obterToken Processa informações e produz um valor de retorno. | Promise (async): token; entrar() |
| `obterToken` (linha 64) | Nenhum parâmetro identificado | A função obterToken Processa informações e produz um valor de retorno. | token; entrar() |
| `sair` (linha 70) | Nenhum parâmetro identificado | A função sair Manipula elementos ou informações da interface. | Sem retorno explícito identificado. |
| `sair` (linha 70) | Nenhum parâmetro identificado | A função sair Manipula elementos ou informações da interface. | Sem retorno explícito identificado. |

---

## Arquivo: `js\data\idb.js`

| Função | Valor de entrada | O que faz | Valor de saída |
|---|---|---|---|
| `erro` (linha 13) | mensagem, causa | A função erro Processa informações e produz um valor de retorno. | new Error(mensagem, { cause: causa |
| `erro` (linha 13) | mensagem, causa | A função erro Processa informações e produz um valor de retorno. | new Error(mensagem, { cause: causa |
| `mensagemDe` (linha 17) | causa | A função mensagemDe Processa informações e produz um valor de retorno. | 'Sem espaÃ§o no navegador para guardar os arquivos. Libere espaÃ§o ou apague materiais antigos.'; 'NÃ£o foi possÃ­vel acessar o armazenamento de arquivos do navegador.' |
| `mensagemDe` (linha 17) | causa | A função mensagemDe Processa informações e produz um valor de retorno. | 'Sem espaÃ§o no navegador para guardar os arquivos. Libere espaÃ§o ou apague materiais antigos.'; 'NÃ£o foi possÃ­vel acessar o armazenamento de arquivos do navegador.' |
| `if` (linha 18) | causa?.name === 'QuotaExceededError' | A função if Processa informações e produz um valor de retorno. | 'Sem espaÃ§o no navegador para guardar os arquivos. Libere espaÃ§o ou apague materiais antigos.' |
| `abrir` (linha 24) | Nenhum parâmetro identificado | A função abrir Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | conexao; Retorno sem expressão identificada |
| `abrir` (linha 24) | Nenhum parâmetro identificado | A função abrir Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | conexao; Retorno sem expressão identificada |
| `if` (linha 27) | !globalThis.indexedDB | A função if Processa informações e produz um valor de retorno. | Retorno sem expressão identificada |
| `transacao` (linha 67) | nomesLojas, modo, acao | A função transacao Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | abrir().then(; Retorno sem expressão identificada |
| `transacao` (linha 67) | nomesLojas, modo, acao | A função transacao Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | abrir().then(; Retorno sem expressão identificada |
| `if` (linha 76) | saida instanceof IDBRequest | Executa a rotina if. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `catch` (linha 83) | causa | A função catch Processa informações e produz um valor de retorno. | Retorno sem expressão identificada |
| `salvarArquivo` (linha 104) | id, blob | A função salvarArquivo Processa informações e produz um valor de retorno. | Promise.reject(erro('Identificador do arquivo invÃ¡lido.')); Promise.reject(erro('Arquivo invÃ¡lido: esperado um arquivo ou Blob.')); transacao([ARQUIVOS], 'readwrite', (loja) => { |
| `salvarArquivo` (linha 104) | id, blob | A função salvarArquivo Processa informações e produz um valor de retorno. | Promise.reject(erro('Identificador do arquivo invÃ¡lido.')); Promise.reject(erro('Arquivo invÃ¡lido: esperado um arquivo ou Blob.')); transacao([ARQUIVOS], 'readwrite', (loja) => { |
| `lerArquivo` (linha 119) | id | A função lerArquivo Processa informações e produz um valor de retorno. | Promise.resolve(null); transacao([ARQUIVOS], 'readonly', (loja) => loja.get(id)).then((registro) => registro?.blob ?? null) |
| `lerArquivo` (linha 119) | id | A função lerArquivo Processa informações e produz um valor de retorno. | Promise.resolve(null); transacao([ARQUIVOS], 'readonly', (loja) => loja.get(id)).then((registro) => registro?.blob ?? null) |
| `listarArquivos` (linha 125) | Nenhum parâmetro identificado | A função listarArquivos Processa informações e produz um valor de retorno. | transacao([ARQUIVOS], 'readonly', (loja) => loja.getAll()).then((registros) => |
| `listarArquivos` (linha 125) | Nenhum parâmetro identificado | A função listarArquivos Processa informações e produz um valor de retorno. | transacao([ARQUIVOS], 'readonly', (loja) => loja.getAll()).then((registros) => |
| `removerArquivo` (linha 132) | id | A função removerArquivo Processa informações e produz um valor de retorno. | Promise.resolve(); transacao([ARQUIVOS], 'readwrite', (loja) => { |
| `removerArquivo` (linha 132) | id | A função removerArquivo Processa informações e produz um valor de retorno. | Promise.resolve(); transacao([ARQUIVOS], 'readwrite', (loja) => { |
| `lerAnotacoes` (linha 145) | materialId | A função lerAnotacoes Processa informações e produz um valor de retorno. | transacao([ANOTACOES], 'readonly', (loja) => |
| `lerAnotacoes` (linha 145) | materialId | A função lerAnotacoes Processa informações e produz um valor de retorno. | transacao([ANOTACOES], 'readonly', (loja) => |
| `salvarAnotacoes` (linha 152) | lista | A função salvarAnotacoes Processa informações e produz um valor de retorno. | Promise.reject(erro('AnotaÃ§Ãµes invÃ¡lidas: esperada uma lista.')); Promise.reject(erro('AnotaÃ§Ã£o invÃ¡lida: "id" e "materialId" sÃ£o obrigatÃ³rios.')); Promise.resolve(0); transacao([ANOTACOES], 'readwrite', (loja) => { |
| `salvarAnotacoes` (linha 152) | lista | A função salvarAnotacoes Processa informações e produz um valor de retorno. | Promise.reject(erro('AnotaÃ§Ãµes invÃ¡lidas: esperada uma lista.')); Promise.reject(erro('AnotaÃ§Ã£o invÃ¡lida: "id" e "materialId" sÃ£o obrigatÃ³rios.')); Promise.resolve(0); transacao([ANOTACOES], 'readwrite', (loja) => { |

---

## Arquivo: `js\data\local.js`

| Função | Valor de entrada | O que faz | Valor de saída |
|---|---|---|---|
| `erro` (linha 25) | mensagem, causa, erros | A função erro Processa informações e produz um valor de retorno. | e |
| `erro` (linha 25) | mensagem, causa, erros | A função erro Processa informações e produz um valor de retorno. | e |
| `lerTexto` (linha 33) | chave | A função lerTexto Manipula dados armazenados no navegador; Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | globalThis.localStorage.getItem(chave) |
| `lerTexto` (linha 33) | chave | A função lerTexto Manipula dados armazenados no navegador; Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | globalThis.localStorage.getItem(chave) |
| `catch` (linha 36) | causa | A função catch Possui tratamento ou disparo de erros. | Sem retorno explícito identificado. |
| `escreverTexto` (linha 44) | chave, texto | A função escreverTexto Manipula dados armazenados no navegador; Possui tratamento ou disparo de erros. | Sem retorno explícito identificado. |
| `escreverTexto` (linha 44) | chave, texto | A função escreverTexto Manipula dados armazenados no navegador; Possui tratamento ou disparo de erros. | Sem retorno explícito identificado. |
| `catch` (linha 47) | causa | A função catch Possui tratamento ou disparo de erros. | Sem retorno explícito identificado. |
| `lerJson` (linha 59) | chave | A função lerJson Processa informações e produz um valor de retorno; Converte ou manipula dados JSON; Possui tratamento ou disparo de erros. | undefined; JSON.parse(bruto) |
| `lerJson` (linha 59) | chave | A função lerJson Processa informações e produz um valor de retorno; Converte ou manipula dados JSON; Possui tratamento ou disparo de erros. | undefined; JSON.parse(bruto) |
| `catch` (linha 64) | causa | A função catch Possui tratamento ou disparo de erros. | Sem retorno explícito identificado. |
| `lerBanco` (linha 76) | Nenhum parâmetro identificado | A função lerBanco Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | novoBanco(); resultado.banco |
| `lerBanco` (linha 76) | Nenhum parâmetro identificado | A função lerBanco Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | novoBanco(); resultado.banco |
| `if` (linha 80) | !resultado.ok | A função if Possui tratamento ou disparo de erros. | Sem retorno explícito identificado. |
| `salvarBanco` (linha 91) | banco | A função salvarBanco Processa informações e produz um valor de retorno; Converte ou manipula dados JSON; Possui tratamento ou disparo de erros. | resultado.banco |
| `salvarBanco` (linha 91) | banco | A função salvarBanco Processa informações e produz um valor de retorno; Converte ou manipula dados JSON; Possui tratamento ou disparo de erros. | resultado.banco |
| `if` (linha 93) | !resultado.ok | A função if Possui tratamento ou disparo de erros. | Sem retorno explícito identificado. |
| `normalizarConfig` (linha 102) | dados | A função normalizarConfig Processa informações e produz um valor de retorno. | { |
| `normalizarConfig` (linha 102) | dados | A função normalizarConfig Processa informações e produz um valor de retorno. | { |
| `lerConfig` (linha 120) | Nenhum parâmetro identificado | A função lerConfig Processa informações e produz um valor de retorno. | normalizarConfig(lerJson(CHAVES.CONFIG)); normalizarConfig({ |
| `lerConfig` (linha 120) | Nenhum parâmetro identificado | A função lerConfig Processa informações e produz um valor de retorno. | normalizarConfig(lerJson(CHAVES.CONFIG)); normalizarConfig({ |
| `salvarConfig` (linha 129) | mudancas = {} | A função salvarConfig Processa informações e produz um valor de retorno; Converte ou manipula dados JSON. | config |
| `salvarConfig` (linha 129) | mudancas = {} | A função salvarConfig Processa informações e produz um valor de retorno; Converte ou manipula dados JSON. | config |
| `lerPrompts` (linha 138) | Nenhum parâmetro identificado | A função lerPrompts Processa informações e produz um valor de retorno. | {; Object.fromEntries(Object.entries(dados).filter(([, v]) => typeof v === 'string')) |
| `lerPrompts` (linha 138) | Nenhum parâmetro identificado | A função lerPrompts Processa informações e produz um valor de retorno. | {; Object.fromEntries(Object.entries(dados).filter(([, v]) => typeof v === 'string')) |
| `salvarPrompts` (linha 150) | prompts | A função salvarPrompts Processa informações e produz um valor de retorno; Converte ou manipula dados JSON. | limpo |
| `salvarPrompts` (linha 150) | prompts | A função salvarPrompts Processa informações e produz um valor de retorno; Converte ou manipula dados JSON. | limpo |

---

## Arquivo: `js\data\modelo.js`

| Função | Valor de entrada | O que faz | Valor de saída |
|---|---|---|---|
| `novoBanco` (linha 34) | Nenhum parâmetro identificado | A função novoBanco Processa informações e produz um valor de retorno. | { versao: VERSAO, atualizadoEm: agora(), materias: [], materiais: [], anotacoes: [] |
| `novoBanco` (linha 34) | Nenhum parâmetro identificado | A função novoBanco Processa informações e produz um valor de retorno. | { versao: VERSAO, atualizadoEm: agora(), materias: [], materiais: [], anotacoes: [] |
| `novoModulo` (linha 38) | dados = {} | A função novoModulo Processa informações e produz um valor de retorno. | { |
| `novoModulo` (linha 38) | dados = {} | A função novoModulo Processa informações e produz um valor de retorno. | { |
| `novaMateria` (linha 50) | dados = {} | A função novaMateria Processa informações e produz um valor de retorno. | { |
| `novaMateria` (linha 50) | dados = {} | A função novaMateria Processa informações e produz um valor de retorno. | { |
| `exigirTexto` (linha 70) | obj, campo, onde, erros | A função exigirTexto Processa informações e produz um valor de retorno. | v; '' |
| `exigirTexto` (linha 70) | obj, campo, onde, erros | A função exigirTexto Processa informações e produz um valor de retorno. | v; '' |
| `textoOpcional` (linha 77) | obj, campo, onde, erros | A função textoOpcional Processa informações e produz um valor de retorno. | v; '' |
| `textoOpcional` (linha 77) | obj, campo, onde, erros | A função textoOpcional Processa informações e produz um valor de retorno. | v; '' |
| `idOuNulo` (linha 84) | obj, campo, onde, erros | A função idOuNulo Processa informações e produz um valor de retorno. | v; null |
| `idOuNulo` (linha 84) | obj, campo, onde, erros | A função idOuNulo Processa informações e produz um valor de retorno. | v; null |
| `escolher` (linha 91) | obj, campo, valores, padrao, onde, erros | A função escolher Processa informações e produz um valor de retorno; Converte ou manipula dados JSON. | v; padrao |
| `escolher` (linha 91) | obj, campo, valores, padrao, onde, erros | A função escolher Processa informações e produz um valor de retorno; Converte ou manipula dados JSON. | v; padrao |
| `booleano` (linha 98) | obj, campo, onde, erros | A função booleano Processa informações e produz um valor de retorno. | v; false |
| `booleano` (linha 98) | obj, campo, onde, erros | A função booleano Processa informações e produz um valor de retorno. | v; false |
| `dataIso` (linha 105) | obj, onde, erros | A função dataIso Processa informações e produz um valor de retorno. | v; EPOCA |
| `dataIso` (linha 105) | obj, onde, erros | A função dataIso Processa informações e produz um valor de retorno. | v; EPOCA |
| `lista` (linha 112) | obj, campo, onde, erros | A função lista Processa informações e produz um valor de retorno. | v; [] |
| `lista` (linha 112) | obj, campo, onde, erros | A função lista Processa informações e produz um valor de retorno. | v; [] |
| `cada` (linha 119) | itens, onde, erros, validar | A função cada Processa informações e produz um valor de retorno. | itens; validar(item, local, erros); null |
| `cada` (linha 119) | itens, onde, erros, validar | A função cada Processa informações e produz um valor de retorno. | itens; validar(item, local, erros); null |
| `validarModulo` (linha 130) | m, onde, erros | A função validarModulo Processa informações e produz um valor de retorno. | { |
| `validarModulo` (linha 130) | m, onde, erros | A função validarModulo Processa informações e produz um valor de retorno. | { |
| `validarMateria` (linha 145) | m, onde, erros | A função validarMateria Processa informações e produz um valor de retorno. | { |
| `validarMateria` (linha 145) | m, onde, erros | A função validarMateria Processa informações e produz um valor de retorno. | { |
| `validarMaterial` (linha 164) | m, onde, erros | A função validarMaterial Processa informações e produz um valor de retorno. | { |
| `validarMaterial` (linha 164) | m, onde, erros | A função validarMaterial Processa informações e produz um valor de retorno. | { |
| `validarAnotacao` (linha 184) | a, onde, erros | A função validarAnotacao Processa informações e produz um valor de retorno. | { |
| `validarAnotacao` (linha 184) | a, onde, erros | A função validarAnotacao Processa informações e produz um valor de retorno. | { |
| `validarBanco` (linha 204) | dados | A função validarBanco Processa informações e produz um valor de retorno. | { ok: false, erros: ['O conteÃºdo nÃ£o Ã© um banco vÃ¡lido (esperado um objeto JSON).'], banco: null; erros.length ? { ok: false, erros, banco: null |
| `validarBanco` (linha 204) | dados | A função validarBanco Processa informações e produz um valor de retorno. | { ok: false, erros: ['O conteÃºdo nÃ£o Ã© um banco vÃ¡lido (esperado um objeto JSON).'], banco: null; erros.length ? { ok: false, erros, banco: null |
| `if` (linha 211) | dados.versao > VERSAO | Executa a rotina if. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |

---

## Arquivo: `js\data\planilha.js`

| Função | Valor de entrada | O que faz | Valor de saída |
|---|---|---|---|
| `configuracao` (linha 5) | Nenhum parâmetro identificado | A função configuracao Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | { url: new URL(urlPlanilha), chave: chavePlanilha |
| `configuracao` (linha 5) | Nenhum parâmetro identificado | A função configuracao Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | { url: new URL(urlPlanilha), chave: chavePlanilha |
| `if` (linha 7) | !urlPlanilha \|\| !chavePlanilha | A função if Possui tratamento ou disparo de erros. | Sem retorno explícito identificado. |
| `pedir` (linha 13) | url, opcoes | A função pedir Realiza comunicação com uma API ou serviço externo; Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | Promise (async): dados |
| `pedir` (linha 13) | url, opcoes | A função pedir Realiza comunicação com uma API ou serviço externo; Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | dados |
| `lerDaPlanilha` (linha 32) | Nenhum parâmetro identificado | A função lerDaPlanilha Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | banco.materias |
| `lerDaPlanilha` (linha 32) | Nenhum parâmetro identificado | A função lerDaPlanilha Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | Promise (async): banco.materias |
| `salvarNaPlanilha` (linha 43) | materia | A função salvarNaPlanilha Converte ou manipula dados JSON. | Sem retorno explícito identificado. |
| `salvarNaPlanilha` (linha 43) | materia | A função salvarNaPlanilha Converte ou manipula dados JSON. | Sem retorno explícito identificado. |
| `testarConexao` (linha 52) | Nenhum parâmetro identificado | A função testarConexao Processa informações e produz um valor de retorno. | true |
| `testarConexao` (linha 52) | Nenhum parâmetro identificado | A função testarConexao Processa informações e produz um valor de retorno. | Promise (async): true |

---

## Arquivo: `js\data\repositorio.js`

| Função | Valor de entrada | O que faz | Valor de saída |
|---|---|---|---|
| `fontesPorTela` (linha 23) | Nenhum parâmetro identificado | A função fontesPorTela Manipula dados armazenados no navegador; Processa informações e produz um valor de retorno; Converte ou manipula dados JSON. | JSON.parse(sessionStorage.getItem(CHAVES.FONTE_TELA)) ?? {; { |
| `fontesPorTela` (linha 23) | Nenhum parâmetro identificado | A função fontesPorTela Manipula dados armazenados no navegador; Processa informações e produz um valor de retorno; Converte ou manipula dados JSON. | JSON.parse(sessionStorage.getItem(CHAVES.FONTE_TELA)) ?? {; { |
| `fonteAtual` (linha 31) | Nenhum parâmetro identificado | A função fonteAtual Processa informações e produz um valor de retorno. | { fonte: daTela ?? global, global, soNestaTela: Boolean(daTela) && daTela !== global |
| `fonteAtual` (linha 31) | Nenhum parâmetro identificado | A função fonteAtual Processa informações e produz um valor de retorno. | { fonte: daTela ?? global, global, soNestaTela: Boolean(daTela) && daTela !== global |
| `definirFonte` (linha 37) | fonte, { soNestaTela = false } = {} | A função definirFonte Manipula dados armazenados no navegador; Converte ou manipula dados JSON; Possui tratamento ou disparo de erros. | Sem retorno explícito identificado. |
| `definirFonte` (linha 37) | fonte, { soNestaTela = false } = {} | A função definirFonte Manipula dados armazenados no navegador; Converte ou manipula dados JSON; Possui tratamento ou disparo de erros. | Sem retorno explícito identificado. |
| `sincronizarPlano` (linha 49) | destino | A função sincronizarPlano Possui tratamento ou disparo de erros. | Sem retorno explícito identificado. |
| `sincronizarPlano` (linha 49) | destino | A função sincronizarPlano Possui tratamento ou disparo de erros. | Sem retorno explícito identificado. |
| `if` (linha 62) | materias.paraLocal.length \|\| materiais.paraLocal.length | Executa a rotina if. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `if` (linha 66) | destino === 'planilha' | Executa a rotina if. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `if` (linha 68) | materias.paraRemoto.length \|\| materiais.paraRemoto.length | Executa a rotina if. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `sincronizarAnotacoes` (linha 75) | Nenhum parâmetro identificado | Executa a rotina sincronizarAnotacoes. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `sincronizarAnotacoes` (linha 75) | Nenhum parâmetro identificado | Executa a rotina sincronizarAnotacoes. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `if` (linha 78) | paraLocal.length | Executa a rotina if. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `enviarMaterial` (linha 85) | id | A função enviarMaterial Processa informações e produz um valor de retorno. | Promise (async): Retorno sem expressão identificada |
| `enviarMaterial` (linha 85) | id | A função enviarMaterial Processa informações e produz um valor de retorno. | Retorno sem expressão identificada |
| `executar` (linha 98) | { destino, tipo, id } | A função executar Processa informações e produz um valor de retorno. | enviarMaterial(id); sincronizarAnotacoes(); sincronizarPlano(destino) |
| `executar` (linha 98) | { destino, tipo, id } | A função executar Processa informações e produz um valor de retorno. | enviarMaterial(id); sincronizarAnotacoes(); sincronizarPlano(destino) |
| `enviarPendentes` (linha 105) | Nenhum parâmetro identificado | A função enviarPendentes Processa informações e produz um valor de retorno. | estado |
| `enviarPendentes` (linha 105) | Nenhum parâmetro identificado | A função enviarPendentes Processa informações e produz um valor de retorno. | Promise (async): estado |
| `propagar` (linha 113) | tipo, id | A função propagar Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | Retorno sem expressão identificada |
| `propagar` (linha 113) | tipo, id | A função propagar Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | Retorno sem expressão identificada |
| `sincronizar` (linha 121) | Nenhum parâmetro identificado | A função sincronizar Processa informações e produz um valor de retorno. | enviarPendentes() |
| `sincronizar` (linha 121) | Nenhum parâmetro identificado | A função sincronizar Processa informações e produz um valor de retorno. | enviarPendentes() |
| `carregar` (linha 129) | Nenhum parâmetro identificado | A função carregar Processa informações e produz um valor de retorno. | { ...banco, materias: ativos(banco.materias), materiais: ativos(banco.materiais) |
| `carregar` (linha 129) | Nenhum parâmetro identificado | A função carregar Processa informações e produz um valor de retorno. | Promise (async): { ...banco, materias: ativos(banco.materias), materiais: ativos(banco.materiais) |
| `gravarItem` (linha 134) | colecao, item | A função gravarItem Processa informações e produz um valor de retorno. | salvo |
| `gravarItem` (linha 134) | colecao, item | A função gravarItem Processa informações e produz um valor de retorno. | salvo |
| `salvarMateria` (linha 148) | dados | A função salvarMateria Processa informações e produz um valor de retorno. | gravarItem('materias', { ...materia, atualizadoEm: agora() |
| `salvarMateria` (linha 148) | dados | A função salvarMateria Processa informações e produz um valor de retorno. | Promise (async): gravarItem('materias', { ...materia, atualizadoEm: agora() |
| `removerMateria` (linha 154) | id | Executa a rotina removerMateria. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `removerMateria` (linha 154) | id | Executa a rotina removerMateria. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `salvarModulo` (linha 158) | materiaId, dados | A função salvarModulo Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | salvarMateria({ id: materiaId, modulos |
| `salvarModulo` (linha 158) | materiaId, dados | A função salvarModulo Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | Promise (async): salvarMateria({ id: materiaId, modulos |
| `listarMateriais` (linha 172) | materiaId | A função listarMateriais Processa informações e produz um valor de retorno. | Promise (async): ativos(lerBanco().materiais).filter((m) => !materiaId \|\| m.materiaId === materiaId) |
| `listarMateriais` (linha 172) | materiaId | A função listarMateriais Processa informações e produz um valor de retorno. | ativos(lerBanco().materiais).filter((m) => !materiaId \|\| m.materiaId === materiaId) |
| `salvarMaterial` (linha 177) | dados, blob | A função salvarMaterial Processa informações e produz um valor de retorno. | salvo |
| `salvarMaterial` (linha 177) | dados, blob | A função salvarMaterial Processa informações e produz um valor de retorno. | Promise (async): salvo |
| `removerMaterial` (linha 189) | id | A função removerMaterial Processa informações e produz um valor de retorno. | Promise (async): Retorno sem expressão identificada |
| `removerMaterial` (linha 189) | id | A função removerMaterial Processa informações e produz um valor de retorno. | Retorno sem expressão identificada |
| `obterArquivo` (linha 196) | id | A função obterArquivo Processa informações e produz um valor de retorno. | Promise (async): local; null; blob |
| `obterArquivo` (linha 196) | id | A função obterArquivo Processa informações e produz um valor de retorno. | local; null; blob |
| `listarAnotacoes` (linha 206) | materialId | A função listarAnotacoes Processa informações e produz um valor de retorno. | Promise (async): ativos(await idb.lerAnotacoes(materialId)) |
| `listarAnotacoes` (linha 206) | materialId | A função listarAnotacoes Processa informações e produz um valor de retorno. | ativos(await idb.lerAnotacoes(materialId)) |
| `salvarAnotacao` (linha 210) | dados | A função salvarAnotacao Processa informações e produz um valor de retorno. | Promise (async): anotacao |
| `salvarAnotacao` (linha 210) | dados | A função salvarAnotacao Processa informações e produz um valor de retorno. | anotacao |
| `importarBackup` (linha 219) | arquivo, { substituir = false } = {} | Executa a rotina importarBackup. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `importarBackup` (linha 219) | arquivo, { substituir = false } = {} | Executa a rotina importarBackup. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `if` (linha 221) | !substituir | Executa a rotina if. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |

---

## Arquivo: `js\data\sync.js`

| Função | Valor de entrada | O que faz | Valor de saída |
|---|---|---|---|
| `mesclar` (linha 8) | locais = [], remotos = [] | A função mesclar Processa informações e produz um valor de retorno. | { itens: [...mapa.values()], paraLocal, paraRemoto |
| `mesclar` (linha 8) | locais = [], remotos = [] | A função mesclar Processa informações e produz um valor de retorno. | { itens: [...mapa.values()], paraLocal, paraRemoto |
| `for` (linha 13) | const remoto of remotos | Executa a rotina for. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `if` (linha 15) | !local \|\| remoto.atualizadoEm > local.atualizadoEm | Executa a rotina if. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `if` (linha 18) | local.atualizadoEm > remoto.atualizadoEm | Executa a rotina if. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `lerFila` (linha 25) | Nenhum parâmetro identificado | A função lerFila Manipula dados armazenados no navegador; Processa informações e produz um valor de retorno; Converte ou manipula dados JSON. | Array.isArray(fila) ? fila : []; [] |
| `lerFila` (linha 25) | Nenhum parâmetro identificado | A função lerFila Manipula dados armazenados no navegador; Processa informações e produz um valor de retorno; Converte ou manipula dados JSON. | Array.isArray(fila) ? fila : []; [] |
| `enfileirar` (linha 38) | operacao | Executa a rotina enfileirar. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `enfileirar` (linha 38) | operacao | Executa a rotina enfileirar. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `processar` (linha 46) | executar | A função processar Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | { enviados, restantes: lerFila().length, erro |
| `processar` (linha 46) | executar | A função processar Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | Promise (async): { enviados, restantes: lerFila().length, erro |
| `catch` (linha 55) | falha | Executa a rotina catch. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `processarFila` (linha 64) | executar | A função processarFila Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | rodada |
| `processarFila` (linha 64) | executar | A função processarFila Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | rodada |

---

## Arquivo: `js\features\leitor.js`

| Função | Valor de entrada | O que faz | Valor de saída |
|---|---|---|---|
| `el` (linha 6) | tag, classe, texto | A função el Manipula elementos ou informações da interface; Processa informações e produz um valor de retorno. | e |
| `el` (linha 6) | tag, classe, texto | A função el Manipula elementos ou informações da interface; Processa informações e produz um valor de retorno. | e |
| `botao` (linha 13) | texto, nome, aoClicar | A função botao Registra ou manipula eventos; Processa informações e produz um valor de retorno. | b |
| `botao` (linha 13) | texto, nome, aoClicar | A função botao Registra ou manipula eventos; Processa informações e produz um valor de retorno. | b |
| `abrirLeitor` (linha 27) | area, { blob, tipo, posicao, aoMudar } | A função abrirLeitor Processa informações e produz um valor de retorno. | Promise (async): abrirMarkdown(area, await blob.text(), posicao, aoMudar); abrirPdf(area, blob, posicao, aoMudar) |
| `abrirLeitor` (linha 27) | area, { blob, tipo, posicao, aoMudar } | A função abrirLeitor Processa informações e produz um valor de retorno. | abrirMarkdown(area, await blob.text(), posicao, aoMudar); abrirPdf(area, blob, posicao, aoMudar) |
| `sumario` (linha 32) | itens | A função sumario Processa informações e produz um valor de retorno. | caixa |
| `sumario` (linha 32) | itens | A função sumario Processa informações e produz um valor de retorno. | caixa |
| `for` (linha 36) | const { titulo, nivel, ir } of itens | Executa a rotina for. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `abrirMarkdown` (linha 48) | area, texto, posicao, aoMudar | A função abrirMarkdown Manipula elementos ou informações da interface; Registra ou manipula eventos; Localiza elementos da página; Processa informações e produz um valor de retorno. | { |
| `abrirMarkdown` (linha 48) | area, texto, posicao, aoMudar | A função abrirMarkdown Manipula elementos ou informações da interface; Registra ou manipula eventos; Localiza elementos da página; Processa informações e produz um valor de retorno. | { |
| `zoom` (linha 67) | passo | Executa a rotina zoom. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `pagina` (linha 73) | Nenhum parâmetro identificado | Executa a rotina pagina. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `abrirPdf` (linha 77) | area, blob, posicao, aoMudar | A função abrirPdf Manipula elementos ou informações da interface; Registra ou manipula eventos; Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | Retorno sem expressão identificada; desenhar(); { |
| `abrirPdf` (linha 77) | area, blob, posicao, aoMudar | A função abrirPdf Manipula elementos ou informações da interface; Registra ou manipula eventos; Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | Promise (async): Retorno sem expressão identificada; desenhar(); { |
| `catch` (linha 81) | causa | A função catch Possui tratamento ou disparo de erros. | Sem retorno explícito identificado. |
| `catch` (linha 88) | causa | A função catch Possui tratamento ou disparo de erros. | Sem retorno explícito identificado. |
| `desenhar` (linha 115) | Nenhum parâmetro identificado | A função desenhar Manipula elementos ou informações da interface; Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | Promise (async): Retorno sem expressão identificada |
| `desenhar` (linha 115) | Nenhum parâmetro identificado | A função desenhar Manipula elementos ou informações da interface; Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | Retorno sem expressão identificada |
| `catch` (linha 131) | erro | A função catch Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | Retorno sem expressão identificada |
| `ir` (linha 141) | pagina | A função ir Processa informações e produz um valor de retorno. | desenhar() |
| `ir` (linha 141) | pagina | A função ir Processa informações e produz um valor de retorno. | desenhar() |
| `percorrer` (linha 154) | nos, nivel | Executa a rotina percorrer. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `for` (linha 155) | const no of nos | Executa a rotina for. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `zoom` (linha 179) | passo | Executa a rotina zoom. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `pagina` (linha 180) | passo | Executa a rotina pagina. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |

---

## Arquivo: `js\features\markdown.js`

| Função | Valor de entrada | O que faz | Valor de saída |
|---|---|---|---|
| `el` (linha 6) | tag, texto | A função el Manipula elementos ou informações da interface; Processa informações e produz um valor de retorno. | e |
| `el` (linha 6) | tag, texto | A função el Manipula elementos ou informações da interface; Processa informações e produz um valor de retorno. | e |
| `inline` (linha 12) | destino, texto | Executa a rotina inline. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `inline` (linha 12) | destino, texto | Executa a rotina inline. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `renderizarMarkdown` (linha 35) | fonte | A função renderizarMarkdown Manipula elementos ou informações da interface; Processa informações e produz um valor de retorno. | grupo; e; raiz |
| `renderizarMarkdown` (linha 35) | fonte | A função renderizarMarkdown Manipula elementos ou informações da interface; Processa informações e produz um valor de retorno. | grupo; e; raiz |
| `coletar` (linha 39) | teste | A função coletar Processa informações e produz um valor de retorno. | grupo |
| `bloco` (linha 44) | tag, texto | A função bloco Processa informações e produz um valor de retorno. | e |
| `while` (linha 51) | i < linhas.length | Executa a rotina while. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `if` (linha 62) | titulo | Executa a rotina if. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |

---

## Arquivo: `js\features\modelos-prompts.js`

| Função | Valor de entrada | O que faz | Valor de saída |
|---|---|---|---|
| `preencher` (linha 48) | modelo, valores | A função preencher Processa informações e produz um valor de retorno. | valores[nome]; trecho; { texto, problemas: [...problemas] |
| `preencher` (linha 48) | modelo, valores | A função preencher Processa informações e produz um valor de retorno. | valores[nome]; trecho; { texto, problemas: [...problemas] |
| `interpretarMapa` (linha 62) | resposta | A função interpretarMapa Processa informações e produz um valor de retorno; Converte ou manipula dados JSON. | falha('NÃ£o encontrei um JSON na resposta.'); falha('O JSON estÃ¡ incompleto ou mal formado. PeÃ§a Ã  IA para reenviar somente o JSON completo.'); falha('A resposta precisa ter a lista "modulos" com pelo menos um mÃ³dulo.'); null; { titulo, topicos: topicos.map((t) => t.trim()).filter(Boolean); erros.length ? falha(...erros) : { erros, materia, modulos |
| `interpretarMapa` (linha 62) | resposta | A função interpretarMapa Processa informações e produz um valor de retorno; Converte ou manipula dados JSON. | falha('NÃ£o encontrei um JSON na resposta.'); falha('O JSON estÃ¡ incompleto ou mal formado. PeÃ§a Ã  IA para reenviar somente o JSON completo.'); falha('A resposta precisa ter a lista "modulos" com pelo menos um mÃ³dulo.'); null; { titulo, topicos: topicos.map((t) => t.trim()).filter(Boolean); erros.length ? falha(...erros) : { erros, materia, modulos |
| `chave` (linha 97) | titulo | A função chave Processa informações e produz um valor de retorno. | slug(String(titulo).replace(/\+/g, ' mais ').replace(/#/g, ' sharp ')) \|\| String(titulo).trim() |
| `chave` (linha 97) | titulo | A função chave Processa informações e produz um valor de retorno. | slug(String(titulo).replace(/\+/g, ' mais ').replace(/#/g, ' sharp ')) \|\| String(titulo).trim() |
| `mesclarModulos` (linha 106) | atuais, importados, manterAusentes | A função mesclarModulos Processa informações e produz um valor de retorno. | modulo; { modulos: modulos.map((m, i) => ({ ...m, ordem: i + 1 |
| `mesclarModulos` (linha 106) | atuais, importados, manterAusentes | A função mesclarModulos Processa informações e produz um valor de retorno. | modulo; { modulos: modulos.map((m, i) => ({ ...m, ordem: i + 1 |

---

## Arquivo: `js\pages\home.js`

| Função | Valor de entrada | O que faz | Valor de saída |
|---|---|---|---|
| `el` (linha 14) | tag, classe, texto | A função el Manipula elementos ou informações da interface; Processa informações e produz um valor de retorno. | e |
| `el` (linha 14) | tag, classe, texto | A função el Manipula elementos ou informações da interface; Processa informações e produz um valor de retorno. | e |
| `escolher` (linha 22) | materias | A função escolher Processa informações e produz um valor de retorno. | null; { materia, modulo |
| `escolher` (linha 22) | materias | A função escolher Processa informações e produz um valor de retorno. | null; { materia, modulo |
| `cartao` (linha 34) | { materia, modulo } | A função cartao Processa informações e produz um valor de retorno. | bloco |
| `cartao` (linha 34) | { materia, modulo } | A função cartao Processa informações e produz um valor de retorno. | bloco |
| `for` (linha 42) | const m of materia.modulos | Executa a rotina for. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `vazioComLink` (linha 65) | area, { titulo, texto }, rotulo | Executa a rotina vazioComLink. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `vazioComLink` (linha 65) | area, { titulo, texto }, rotulo | Executa a rotina vazioComLink. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `atualizarSelo` (linha 72) | Nenhum parâmetro identificado | A função atualizarSelo Manipula elementos ou informações da interface; Localiza elementos da página. | Sem retorno explícito identificado. |
| `atualizarSelo` (linha 72) | Nenhum parâmetro identificado | A função atualizarSelo Manipula elementos ou informações da interface; Localiza elementos da página. | Sem retorno explícito identificado. |
| `desenhar` (linha 79) | Nenhum parâmetro identificado | A função desenhar Manipula elementos ou informações da interface; Localiza elementos da página; Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | Retorno sem expressão identificada |
| `desenhar` (linha 79) | Nenhum parâmetro identificado | A função desenhar Manipula elementos ou informações da interface; Localiza elementos da página; Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | Promise (async): Retorno sem expressão identificada |
| `if` (linha 89) | !materias.length | Executa a rotina if. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `catch` (linha 102) | erro | A função catch Processa informações e produz um valor de retorno. | Retorno sem expressão identificada |
| `iniciar` (linha 112) | Nenhum parâmetro identificado | A função iniciar Manipula elementos ou informações da interface; Registra ou manipula eventos; Localiza elementos da página. | Sem retorno explícito identificado. |
| `iniciar` (linha 112) | Nenhum parâmetro identificado | A função iniciar Manipula elementos ou informações da interface; Registra ou manipula eventos; Localiza elementos da página. | Sem retorno explícito identificado. |

---

## Arquivo: `js\pages\ler.js`

| Função | Valor de entrada | O que faz | Valor de saída |
|---|---|---|---|
| `el` (linha 22) | tag, classe, texto | A função el Manipula elementos ou informações da interface; Processa informações e produz um valor de retorno. | e |
| `el` (linha 22) | tag, classe, texto | A função el Manipula elementos ou informações da interface; Processa informações e produz um valor de retorno. | e |
| `relatar` (linha 29) | erro | A função relatar Registra informações no console. | Sem retorno explícito identificado. |
| `selecao` (linha 36) | pares, valor = '' | A função selecao Processa informações e produz um valor de retorno. | s |
| `selecao` (linha 36) | pares, valor = '' | A função selecao Processa informações e produz um valor de retorno. | s |
| `campo` (linha 43) | rotulo, controle | A função campo Processa informações e produz um valor de retorno. | bloco |
| `campo` (linha 43) | rotulo, controle | A função campo Processa informações e produz um valor de retorno. | bloco |
| `importar` (linha 49) | Nenhum parâmetro identificado | A função importar Registra ou manipula eventos; Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | Retorno sem expressão identificada |
| `importar` (linha 49) | Nenhum parâmetro identificado | A função importar Registra ou manipula eventos; Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | Retorno sem expressão identificada |
| `if` (linha 50) | !materias.length | A função if Processa informações e produz um valor de retorno. | Retorno sem expressão identificada |
| `listarModulos` (linha 59) | Nenhum parâmetro identificado | Executa a rotina listarModulos. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `remover` (linha 94) | material | A função remover Processa informações e produz um valor de retorno. | Retorno sem expressão identificada |
| `remover` (linha 94) | material | A função remover Processa informações e produz um valor de retorno. | Promise (async): Retorno sem expressão identificada |
| `linha` (linha 107) | material, locais | A função linha Manipula elementos ou informações da interface; Registra ou manipula eventos; Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | item |
| `linha` (linha 107) | material, locais | A função linha Manipula elementos ou informações da interface; Registra ou manipula eventos; Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | item |
| `if` (linha 127) | local \|\| material.driveId | A função if Manipula elementos ou informações da interface. | Sem retorno explícito identificado. |
| `listar` (linha 146) | Nenhum parâmetro identificado | A função listar Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | Promise (async): Retorno sem expressão identificada |
| `listar` (linha 146) | Nenhum parâmetro identificado | A função listar Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | Retorno sem expressão identificada |
| `if` (linha 162) | !visiveis.length | A função if Processa informações e produz um valor de retorno. | Retorno sem expressão identificada |
| `catch` (linha 169) | erro | A função catch Processa informações e produz um valor de retorno. | Retorno sem expressão identificada |
| `criarGravador` (linha 178) | material | A função criarGravador Manipula elementos ou informações da interface; Registra ou manipula eventos; Processa informações e produz um valor de retorno; Executa operações programadas; Possui tratamento ou disparo de erros. | Retorno sem expressão identificada; (posicao, percentual) => { |
| `criarGravador` (linha 178) | material | A função criarGravador Manipula elementos ou informações da interface; Registra ou manipula eventos; Processa informações e produz um valor de retorno; Executa operações programadas; Possui tratamento ou disparo de erros. | Retorno sem expressão identificada; (posicao, percentual) => { |
| `gravar` (linha 182) | Nenhum parâmetro identificado | A função gravar Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | Retorno sem expressão identificada |
| `ler` (linha 199) | id | A função ler Manipula elementos ou informações da interface; Registra ou manipula eventos; Processa informações e produz um valor de retorno; Registra informações no console; Possui tratamento ou disparo de erros. | Retorno sem expressão identificada |
| `ler` (linha 199) | id | A função ler Manipula elementos ou informações da interface; Registra ou manipula eventos; Processa informações e produz um valor de retorno; Registra informações no console; Possui tratamento ou disparo de erros. | Promise (async): Retorno sem expressão identificada |
| `catch` (linha 230) | erro | A função catch Registra ou manipula eventos; Registra informações no console. | Sem retorno explícito identificado. |
| `iniciar` (linha 243) | Nenhum parâmetro identificado | A função iniciar Registra ou manipula eventos; Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | Retorno sem expressão identificada |
| `iniciar` (linha 243) | Nenhum parâmetro identificado | A função iniciar Registra ou manipula eventos; Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | Promise (async): Retorno sem expressão identificada |
| `catch` (linha 253) | erro | Executa a rotina catch. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `if` (linha 260) | id | A função if Processa informações e produz um valor de retorno. | Retorno sem expressão identificada |

---

## Arquivo: `js\pages\mapa.js`

| Função | Valor de entrada | O que faz | Valor de saída |
|---|---|---|---|
| `el` (linha 22) | tag, classe, texto | A função el Manipula elementos ou informações da interface; Processa informações e produz um valor de retorno. | e |
| `el` (linha 22) | tag, classe, texto | A função el Manipula elementos ou informações da interface; Processa informações e produz um valor de retorno. | e |
| `botao` (linha 30) | texto, classe, chave, aoClicar, nomeAcessivel | A função botao Registra ou manipula eventos; Processa informações e produz um valor de retorno; Registra informações no console; Possui tratamento ou disparo de erros. | Retorno sem expressão identificada; b |
| `botao` (linha 30) | texto, classe, chave, aoClicar, nomeAcessivel | A função botao Registra ou manipula eventos; Processa informações e produz um valor de retorno; Registra informações no console; Possui tratamento ou disparo de erros. | Retorno sem expressão identificada; b |
| `catch` (linha 40) | erro | A função catch Registra informações no console. | Sem retorno explícito identificado. |
| `obterMateria` (linha 51) | id | A função obterMateria Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | materia |
| `obterMateria` (linha 51) | id | A função obterMateria Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | Promise (async): materia |
| `campo` (linha 61) | rotulo, controle | A função campo Processa informações e produz um valor de retorno. | { bloco, controle, erro |
| `campo` (linha 61) | rotulo, controle | A função campo Processa informações e produz um valor de retorno. | { bloco, controle, erro |
| `entrada` (linha 69) | valor = '' | A função entrada Processa informações e produz um valor de retorno. | e |
| `entrada` (linha 69) | valor = '' | A função entrada Processa informações e produz um valor de retorno. | e |
| `selecao` (linha 76) | opcoes, valor | A função selecao Processa informações e produz um valor de retorno. | s |
| `selecao` (linha 76) | opcoes, valor | A função selecao Processa informações e produz um valor de retorno. | s |
| `exigir` (linha 83) | { bloco, controle, erro }, mensagem | A função exigir Manipula elementos ou informações da interface; Processa informações e produz um valor de retorno. | valor |
| `exigir` (linha 83) | { bloco, controle, erro }, mensagem | A função exigir Manipula elementos ou informações da interface; Processa informações e produz um valor de retorno. | valor |
| `abrirFormulario` (linha 93) | titulo, campos, aoSalvar | A função abrirFormulario Registra ou manipula eventos; Localiza elementos da página; Processa informações e produz um valor de retorno. | Retorno sem expressão identificada |
| `abrirFormulario` (linha 93) | titulo, campos, aoSalvar | A função abrirFormulario Registra ou manipula eventos; Localiza elementos da página; Processa informações e produz um valor de retorno. | Retorno sem expressão identificada |
| `formMateria` (linha 111) | materia | A função formMateria Processa informações e produz um valor de retorno. | false; true |
| `formMateria` (linha 111) | materia | A função formMateria Processa informações e produz um valor de retorno. | false; true |
| `if` (linha 130) | !materia | Executa a rotina if. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `formModulo` (linha 141) | materiaId, modulo | A função formModulo Processa informações e produz um valor de retorno. | false; true |
| `formModulo` (linha 141) | materiaId, modulo | A função formModulo Processa informações e produz um valor de retorno. | false; true |
| `excluirMateria` (linha 162) | materia | A função excluirMateria Processa informações e produz um valor de retorno. | Promise (async): Retorno sem expressão identificada |
| `excluirMateria` (linha 162) | materia | A função excluirMateria Processa informações e produz um valor de retorno. | Retorno sem expressão identificada |
| `excluirModulo` (linha 175) | materiaId, modulo | A função excluirModulo Processa informações e produz um valor de retorno. | Promise (async): Retorno sem expressão identificada |
| `excluirModulo` (linha 175) | materiaId, modulo | A função excluirModulo Processa informações e produz um valor de retorno. | Retorno sem expressão identificada |
| `moverModulo` (linha 191) | materiaId, moduloId, passo | A função moverModulo Processa informações e produz um valor de retorno. | Retorno sem expressão identificada |
| `moverModulo` (linha 191) | materiaId, moduloId, passo | A função moverModulo Processa informações e produz um valor de retorno. | Promise (async): Retorno sem expressão identificada |
| `progresso` (linha 203) | materia | A função progresso Processa informações e produz um valor de retorno. | bloco |
| `progresso` (linha 203) | materia | A função progresso Processa informações e produz um valor de retorno. | bloco |
| `if` (linha 210) | total | Executa a rotina if. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `for` (linha 213) | const m of materia.modulos | Executa a rotina for. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `linhaModulo` (linha 225) | materia, modulo, posicao | A função linhaModulo Processa informações e produz um valor de retorno. | item |
| `linhaModulo` (linha 225) | materia, modulo, posicao | A função linhaModulo Processa informações e produz um valor de retorno. | item |
| `if` (linha 238) | modulo.topicos.length | Executa a rotina if. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `if` (linha 248) | !modulo.concluido && !atual | Executa a rotina if. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `cartaoMateria` (linha 272) | materia | A função cartaoMateria Registra ou manipula eventos; Processa informações e produz um valor de retorno. | cartao |
| `cartaoMateria` (linha 272) | materia | A função cartaoMateria Registra ou manipula eventos; Processa informações e produz um valor de retorno. | cartao |
| `if` (linha 300) | materia.modulos.length | Executa a rotina if. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `devolverFoco` (linha 308) | chave | A função devolverFoco Localiza elementos da página; Processa informações e produz um valor de retorno. | Retorno sem expressão identificada |
| `devolverFoco` (linha 308) | chave | A função devolverFoco Localiza elementos da página; Processa informações e produz um valor de retorno. | Retorno sem expressão identificada |
| `desenharLista` (linha 317) | Nenhum parâmetro identificado | A função desenharLista Manipula elementos ou informações da interface. | Sem retorno explícito identificado. |
| `desenharLista` (linha 317) | Nenhum parâmetro identificado | A função desenharLista Manipula elementos ou informações da interface. | Sem retorno explícito identificado. |
| `if` (linha 325) | !materias.length | Executa a rotina if. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `if` (linha 327) | !visiveis.length | Executa a rotina if. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `atualizarSelo` (linha 336) | Nenhum parâmetro identificado | A função atualizarSelo Manipula elementos ou informações da interface. | Sem retorno explícito identificado. |
| `atualizarSelo` (linha 336) | Nenhum parâmetro identificado | A função atualizarSelo Manipula elementos ou informações da interface. | Sem retorno explícito identificado. |
| `mostrarErro` (linha 343) | erro | Executa a rotina mostrarErro. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `mostrarErro` (linha 343) | erro | Executa a rotina mostrarErro. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `atualizar` (linha 351) | Nenhum parâmetro identificado | A função atualizar Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | Retorno sem expressão identificada |
| `atualizar` (linha 351) | Nenhum parâmetro identificado | A função atualizar Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | Promise (async): Retorno sem expressão identificada |
| `catch` (linha 359) | erro | A função catch Processa informações e produz um valor de retorno. | Retorno sem expressão identificada |
| `iniciar` (linha 365) | Nenhum parâmetro identificado | A função iniciar Registra ou manipula eventos; Possui tratamento ou disparo de erros. | Sem retorno explícito identificado. |
| `iniciar` (linha 365) | Nenhum parâmetro identificado | A função iniciar Registra ou manipula eventos; Possui tratamento ou disparo de erros. | Sem retorno explícito identificado. |
| `catch` (linha 375) | erro | Executa a rotina catch. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |

---

## Arquivo: `js\pages\prompts.js`

| Função | Valor de entrada | O que faz | Valor de saída |
|---|---|---|---|
| `el` (linha 20) | tag, classe, texto | A função el Manipula elementos ou informações da interface; Processa informações e produz um valor de retorno. | e |
| `el` (linha 20) | tag, classe, texto | A função el Manipula elementos ou informações da interface; Processa informações e produz um valor de retorno. | e |
| `aoClicar` (linha 28) | id, acao, evento = 'click' | A função aoClicar Registra ou manipula eventos; Registra informações no console; Possui tratamento ou disparo de erros. | Sem retorno explícito identificado. |
| `aoClicar` (linha 28) | id, acao, evento = 'click' | A função aoClicar Registra ou manipula eventos; Registra informações no console; Possui tratamento ou disparo de erros. | Sem retorno explícito identificado. |
| `catch` (linha 32) | erro | A função catch Registra informações no console. | Sem retorno explícito identificado. |
| `opcoes` (linha 39) | select, pares, valor = select.value | Executa a rotina opcoes. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `opcoes` (linha 39) | select, pares, valor = select.value | Executa a rotina opcoes. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `valores` (linha 51) | Nenhum parâmetro identificado | A função valores Processa informações e produz um valor de retorno. | { |
| `valores` (linha 51) | Nenhum parâmetro identificado | A função valores Processa informações e produz um valor de retorno. | { |
| `atualizarPrevia` (linha 66) | Nenhum parâmetro identificado | Executa a rotina atualizarPrevia. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `atualizarPrevia` (linha 66) | Nenhum parâmetro identificado | Executa a rotina atualizarPrevia. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `atualizarCampos` (linha 73) | Nenhum parâmetro identificado | Executa a rotina atualizarCampos. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `atualizarCampos` (linha 73) | Nenhum parâmetro identificado | Executa a rotina atualizarCampos. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `mostrarModelo` (linha 84) | nome | Executa a rotina mostrarModelo. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `mostrarModelo` (linha 84) | nome | Executa a rotina mostrarModelo. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `salvar` (linha 106) | Nenhum parâmetro identificado | A função salvar Possui tratamento ou disparo de erros. | Sem retorno explícito identificado. |
| `salvar` (linha 106) | Nenhum parâmetro identificado | A função salvar Possui tratamento ou disparo de erros. | Sem retorno explícito identificado. |
| `duplicar` (linha 117) | Nenhum parâmetro identificado | Executa a rotina duplicar. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `duplicar` (linha 117) | Nenhum parâmetro identificado | Executa a rotina duplicar. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `remover` (linha 127) | Nenhum parâmetro identificado | A função remover Processa informações e produz um valor de retorno. | Promise (async): Retorno sem expressão identificada |
| `remover` (linha 127) | Nenhum parâmetro identificado | A função remover Processa informações e produz um valor de retorno. | Retorno sem expressão identificada |
| `exportar` (linha 144) | Nenhum parâmetro identificado | A função exportar Converte ou manipula dados JSON; Executa operações programadas. | Sem retorno explícito identificado. |
| `exportar` (linha 144) | Nenhum parâmetro identificado | A função exportar Converte ou manipula dados JSON; Executa operações programadas. | Sem retorno explícito identificado. |
| `importar` (linha 153) | evento | A função importar Processa informações e produz um valor de retorno; Converte ou manipula dados JSON; Possui tratamento ou disparo de erros. | Retorno sem expressão identificada |
| `importar` (linha 153) | evento | A função importar Processa informações e produz um valor de retorno; Converte ou manipula dados JSON; Possui tratamento ou disparo de erros. | Promise (async): Retorno sem expressão identificada |
| `copiar` (linha 183) | Nenhum parâmetro identificado | Executa a rotina copiar. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `copiar` (linha 183) | Nenhum parâmetro identificado | Executa a rotina copiar. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `destino` (linha 199) | nome | A função destino Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | escolhida; iguais[0] |
| `destino` (linha 199) | nome | A função destino Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | escolhida; iguais[0] |
| `previa` (linha 207) | Nenhum parâmetro identificado | A função previa Manipula elementos ou informações da interface; Registra ou manipula eventos; Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | Retorno sem expressão identificada; 'novo'; 'fora da resposta, mantido'; m.concluido ? 'jÃ¡ existe, segue concluÃ­do' : 'jÃ¡ existe' |
| `previa` (linha 207) | Nenhum parâmetro identificado | A função previa Manipula elementos ou informações da interface; Registra ou manipula eventos; Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | Promise (async): Retorno sem expressão identificada; 'novo'; 'fora da resposta, mantido'; m.concluido ? 'jÃ¡ existe, segue concluÃ­do' : 'jÃ¡ existe' |
| `if` (linha 213) | !nome | A função if Processa informações e produz um valor de retorno. | Retorno sem expressão identificada |
| `desenhar` (linha 228) | Nenhum parâmetro identificado | A função desenhar Manipula elementos ou informações da interface; Processa informações e produz um valor de retorno. | 'novo'; 'fora da resposta, mantido'; m.concluido ? 'jÃ¡ existe, segue concluÃ­do' : 'jÃ¡ existe' |
| `situacao` (linha 230) | m | A função situacao Processa informações e produz um valor de retorno. | 'novo'; 'fora da resposta, mantido'; m.concluido ? 'jÃ¡ existe, segue concluÃ­do' : 'jÃ¡ existe' |
| `if` (linha 257) | alvo && atual?.atualizadoEm !== antes | A função if Possui tratamento ou disparo de erros. | Sem retorno explícito identificado. |
| `atualizarDados` (linha 278) | Nenhum parâmetro identificado | Executa a rotina atualizarDados. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `atualizarDados` (linha 278) | Nenhum parâmetro identificado | Executa a rotina atualizarDados. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `iniciar` (linha 284) | Nenhum parâmetro identificado | A função iniciar Manipula elementos ou informações da interface; Registra ou manipula eventos; Possui tratamento ou disparo de erros. | Sem retorno explícito identificado. |
| `iniciar` (linha 284) | Nenhum parâmetro identificado | A função iniciar Manipula elementos ou informações da interface; Registra ou manipula eventos; Possui tratamento ou disparo de erros. | Sem retorno explícito identificado. |

---

## Arquivo: `js\ui\avisos.js`

| Função | Valor de entrada | O que faz | Valor de saída |
|---|---|---|---|
| `criar` (linha 8) | tag, classe, texto | A função criar Manipula elementos ou informações da interface; Processa informações e produz um valor de retorno. | elemento |
| `criar` (linha 8) | tag, classe, texto | A função criar Manipula elementos ou informações da interface; Processa informações e produz um valor de retorno. | elemento |
| `posicionarPilha` (linha 19) | Nenhum parâmetro identificado | A função posicionarPilha Manipula elementos ou informações da interface; Registra ou manipula eventos; Localiza elementos da página. | Sem retorno explícito identificado. |
| `posicionarPilha` (linha 19) | Nenhum parâmetro identificado | A função posicionarPilha Manipula elementos ou informações da interface; Registra ou manipula eventos; Localiza elementos da página. | Sem retorno explícito identificado. |
| `if` (linha 20) | !pilha | Executa a rotina if. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `if` (linha 27) | pilha.parentElement !== destino | A função if Manipula elementos ou informações da interface; Registra ou manipula eventos. | Sem retorno explícito identificado. |
| `if` (linha 29) | destino !== document.body | A função if Registra ou manipula eventos. | Sem retorno explícito identificado. |
| `if` (linha 35) | pilha.showPopover | Executa a rotina if. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `avisar` (linha 42) | mensagem, tipo = 'info' | A função avisar Processa informações e produz um valor de retorno; Executa operações programadas. | toast |
| `avisar` (linha 42) | mensagem, tipo = 'info' | A função avisar Processa informações e produz um valor de retorno; Executa operações programadas. | toast |
| `preencher` (linha 55) | area, classe, titulo, texto | A função preencher Processa informações e produz um valor de retorno. | bloco |
| `preencher` (linha 55) | area, classe, titulo, texto | A função preencher Processa informações e produz um valor de retorno. | bloco |
| `estadoVazio` (linha 64) | area, { titulo, texto } = {} | A função estadoVazio Processa informações e produz um valor de retorno. | preencher(area, 'vazio', titulo, texto) |
| `estadoVazio` (linha 64) | area, { titulo, texto } = {} | A função estadoVazio Processa informações e produz um valor de retorno. | preencher(area, 'vazio', titulo, texto) |
| `estadoErro` (linha 69) | area, { titulo, texto } = {} | A função estadoErro Processa informações e produz um valor de retorno. | bloco |
| `estadoErro` (linha 69) | area, { titulo, texto } = {} | A função estadoErro Processa informações e produz um valor de retorno. | bloco |
| `carregando` (linha 76) | area, texto = 'Carregandoâ€¦' | A função carregando Processa informações e produz um valor de retorno. | bloco |
| `carregando` (linha 76) | area, texto = 'Carregandoâ€¦' | A função carregando Processa informações e produz um valor de retorno. | bloco |

---

## Arquivo: `js\ui\config-fonte.js`

| Função | Valor de entrada | O que faz | Valor de saída |
|---|---|---|---|
| `el` (linha 15) | tag, classe, texto | A função el Manipula elementos ou informações da interface; Processa informações e produz um valor de retorno. | e |
| `el` (linha 15) | tag, classe, texto | A função el Manipula elementos ou informações da interface; Processa informações e produz um valor de retorno. | e |
| `criarCampo` (linha 22) | rotulo, tipo, valor | A função criarCampo Processa informações e produz um valor de retorno. | { rot, entrada |
| `criarCampo` (linha 22) | rotulo, tipo, valor | A função criarCampo Processa informações e produz um valor de retorno. | { rot, entrada |
| `criarOpcao` (linha 30) | { id, rotulo, ajuda }, marcada | A função criarOpcao Processa informações e produz um valor de retorno. | rot |
| `criarOpcao` (linha 30) | { id, rotulo, ajuda }, marcada | A função criarOpcao Processa informações e produz um valor de retorno. | rot |
| `criarBackup` (linha 40) | Nenhum parâmetro identificado | A função criarBackup Registra ou manipula eventos; Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | Retorno sem expressão identificada; bloco |
| `criarBackup` (linha 40) | Nenhum parâmetro identificado | A função criarBackup Registra ou manipula eventos; Processa informações e produz um valor de retorno; Possui tratamento ou disparo de erros. | Retorno sem expressão identificada; bloco |
| `catch` (linha 51) | erro | Executa a rotina catch. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `catch` (linha 63) | erro | Executa a rotina catch. Finalidade específica não identificada automaticamente. | Sem retorno explícito identificado. |
| `preparar` (linha 72) | fonte, c | A função preparar Possui tratamento ou disparo de erros. | Sem retorno explícito identificado. |
| `preparar` (linha 72) | fonte, c | A função preparar Possui tratamento ou disparo de erros. | Sem retorno explícito identificado. |
| `if` (linha 73) | fonte === 'drive' | A função if Possui tratamento ou disparo de erros. | Sem retorno explícito identificado. |
| `if` (linha 79) | fonte === 'planilha' | A função if Possui tratamento ou disparo de erros. | Sem retorno explícito identificado. |
| `catch` (linha 91) | erro | A função catch Possui tratamento ou disparo de erros. | Sem retorno explícito identificado. |
| `abrirConfigFonte` (linha 103) | { primeiroAcesso = false } = {} | A função abrirConfigFonte Registra ou manipula eventos; Localiza elementos da página; Processa informações e produz um valor de retorno. | new Promise((resolver) => { |
| `abrirConfigFonte` (linha 103) | { primeiroAcesso = false } = {} | A função abrirConfigFonte Registra ou manipula eventos; Localiza elementos da página; Processa informações e produz um valor de retorno. | new Promise((resolver) => { |
| `mostrar` (linha 130) | Nenhum parâmetro identificado | A função mostrar Localiza elementos da página. | Sem retorno explícito identificado. |
| `exigirFonte` (linha 166) | Nenhum parâmetro identificado | A função exigirFonte Processa informações e produz um valor de retorno. | fonte; escolhida; 'local' |
| `exigirFonte` (linha 166) | Nenhum parâmetro identificado | A função exigirFonte Processa informações e produz um valor de retorno. | Promise (async): fonte; escolhida; 'local' |

---

## Arquivo: `js\ui\modal.js`

| Função | Valor de entrada | O que faz | Valor de saída |
|---|---|---|---|
| `botao` (linha 5) | rotulo, classe | A função botao Manipula elementos ou informações da interface; Processa informações e produz um valor de retorno. | b |
| `botao` (linha 5) | rotulo, classe | A função botao Manipula elementos ou informações da interface; Processa informações e produz um valor de retorno. | b |
| `abrirModal` (linha 20) | { titulo, conteudo = '', acoes = [], cheio = false, aoFechar } = {} | A função abrirModal Manipula elementos ou informações da interface; Registra ou manipula eventos; Processa informações e produz um valor de retorno; Registra informações no console; Possui tratamento ou disparo de erros. | Retorno sem expressão identificada; modal |
| `abrirModal` (linha 20) | { titulo, conteudo = '', acoes = [], cheio = false, aoFechar } = {} | A função abrirModal Manipula elementos ou informações da interface; Registra ou manipula eventos; Processa informações e produz um valor de retorno; Registra informações no console; Possui tratamento ou disparo de erros. | Retorno sem expressão identificada; modal |
| `fechar` (linha 39) | Nenhum parâmetro identificado | A função fechar Processa informações e produz um valor de retorno. | Retorno sem expressão identificada |
| `if` (linha 49) | acoes.length | A função if Manipula elementos ou informações da interface; Registra ou manipula eventos; Processa informações e produz um valor de retorno; Registra informações no console; Possui tratamento ou disparo de erros. | Retorno sem expressão identificada |
| `for` (linha 52) | const { rotulo, classe, foco, aoClicar } of acoes | A função for Registra ou manipula eventos; Processa informações e produz um valor de retorno; Registra informações no console; Possui tratamento ou disparo de erros. | Retorno sem expressão identificada |
| `catch` (linha 60) | erro | A função catch Registra informações no console. | Sem retorno explícito identificado. |
| `confirmar` (linha 87) | { titulo, mensagem, rotulo = 'Confirmar', perigo = false } | A função confirmar Processa informações e produz um valor de retorno. | new Promise((resolver) => { |
| `confirmar` (linha 87) | { titulo, mensagem, rotulo = 'Confirmar', perigo = false } | A função confirmar Processa informações e produz um valor de retorno. | new Promise((resolver) => { |

---

## Arquivo: `js\ui\navegacao.js`

| Função | Valor de entrada | O que faz | Valor de saída |
|---|---|---|---|
| `montarNavegacao` (linha 19) | paginaAtual | A função montarNavegacao Manipula elementos ou informações da interface; Localiza elementos da página; Processa informações e produz um valor de retorno. | `<li><a class="nav__item" href="${escapar(href); nav |
| `montarNavegacao` (linha 19) | paginaAtual | A função montarNavegacao Manipula elementos ou informações da interface; Localiza elementos da página; Processa informações e produz um valor de retorno. | `<li><a class="nav__item" href="${escapar(href); nav |

---

## Arquivo: `js\ui\tema.js`

| Função | Valor de entrada | O que faz | Valor de saída |
|---|---|---|---|
| `aplicar` (linha 10) | { tema, tamanhoFonte } | A função aplicar Manipula elementos ou informações da interface. | Sem retorno explícito identificado. |
| `aplicar` (linha 10) | { tema, tamanhoFonte } | A função aplicar Manipula elementos ou informações da interface. | Sem retorno explícito identificado. |
| `aplicarTema` (linha 18) | Nenhum parâmetro identificado | A função aplicarTema Processa informações e produz um valor de retorno. | { tema, tamanhoFonte |
| `aplicarTema` (linha 18) | Nenhum parâmetro identificado | A função aplicarTema Processa informações e produz um valor de retorno. | { tema, tamanhoFonte |
| `alternarTema` (linha 25) | Nenhum parâmetro identificado | A função alternarTema Processa informações e produz um valor de retorno. | salvarConfig({ tema: proximo |
| `alternarTema` (linha 25) | Nenhum parâmetro identificado | A função alternarTema Processa informações e produz um valor de retorno. | salvarConfig({ tema: proximo |
| `ajustarFonte` (linha 37) | delta | A função ajustarFonte Processa informações e produz um valor de retorno. | novo.tamanhoFonte |
| `ajustarFonte` (linha 37) | delta | A função ajustarFonte Processa informações e produz um valor de retorno. | novo.tamanhoFonte |

---

## Resumo da análise

- Arquivos analisados: **24**
- Funções identificadas: **454**

## Observações

- A análise é estática e não executa o código JavaScript.
- Os resumos são aproximações automáticas.
- Os parâmetros são extraídos das declarações reconhecidas.
- Os retornos representam expressões encontradas em instruções return.
- Funções com sintaxe não reconhecida podem não aparecer.
- Funções arrow com retorno sem chaves podem não ser identificadas.
- Os resultados devem ser conferidos quando utilizados como documentação técnica definitiva.

Nenhum arquivo-fonte foi modificado.
