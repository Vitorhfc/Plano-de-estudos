# Mapa do JS
## js/base.js
- Para que serve: funções comuns, dados e rotas.
- Expõe: App.el(tag,props,...filhos)->Element; App.dados.ler()->dados; App.dados.salvar(dados)->boolean; App.montarPrompt(modelo,valores)->string; App.copiar(texto)->Promise<boolean>; App.baixar(nome,conteudo,tipo); App.aviso(msg); App.rotas.registrar(nome,{iniciar(secao),aoEntrar(secao)}); App.templates
- Depende de: #aviso, seções [data-tela], .barra a
- Usado por: todos


## templates/mapa.js
- Para que serve: texto do prompt de mapa.
- Expõe: App.templates.mapa (string): {{tema}} {{objetivo}} {{profundidade}} {{foco}} {{modulos_anteriores}}
- Depende de: js/base.js
- Usado por: js/tela-mapa.js

## templates/conteudo.js
- Para que serve: texto do prompt de conteudo.
- Expõe: App.templates.conteudo.{base,pdf,epub,md}: {{formato}} {{regras_formato}} {{modulo}}
- Depende de: js/base.js
- Usado por: js/tela-conteudo.js

## templates/referencias.js
- Para que serve: texto do prompt de referencias.
- Expõe: App.templates.referencias.{base,semPagos,comPagos}: {{escopo}} {{regra_pagos}}
- Depende de: js/base.js
- Usado por: js/tela-referencias.js

## js/mapa-dados.js
- Para que serve: extrair e validar JSON de mapa.
- Expõe: App.mapaDados.extrair(texto)->obj; validar(obj)->{mapa,ajustes}; ler(texto)->{mapa,ajustes}; novoId()->string (erros via throw)
- Depende de: base.js
- Usado por: tela-mapa.js, mapas-salvos.js

## js/mapas-salvos.js
- Para que serve: lista, excluir, exportar, importar, expandir.
- Expõe: App.mapasSalvos.iniciar(no, aoExpandir(item, modulo)); desenhar()
- Depende de: base.js, mapa-dados.js
- Usado por: tela-mapa.js

## js/tela-mapa.js
- Para que serve: formulário, prompt, rascunho, prévia e salvamento.
- Expõe: nada (rota "mapa")
- Depende de: base.js, templates/mapa.js, mapa-dados.js, mapas-salvos.js
- Usado por: index.html

## js/tela-conteudo.js
- Para que serve: escolher mapa, módulo e formato e montar o prompt da aula.
- Expõe: nada (rota "conteudo")
- Depende de: base.js, templates/conteudo.js
- Usado por: index.html

## js/tela-referencias.js
- Para que serve: origem do assunto, opção de pagos e prompt de referências.
- Expõe: nada (rota "referencias")
- Depende de: base.js, templates/referencias.js
- Usado por: index.html

## js/sincronizar.js
- Para que serve: enviar/buscar mapas, arquivos para o Drive, salvar referências.
- Expõe: nada (painel .sincronizar); acrescenta pedido de JSON em App.templates.referencias.base
- Depende de: base.js, mapa-dados.js, mapas-salvos.js, Codigo.gs publicado
- Usado por: index.html

## js/tela-inicio.js
- Para que serve: tela inicio.
- Expõe: nada
- Depende de: base.js
- Usado por: index.html

## js/tela-biblioteca.js
- Para que serve: tela biblioteca.
- Expõe: nada
- Depende de: base.js, sincronizar.js (App.sync.chamar)
- Usado por: index.html
