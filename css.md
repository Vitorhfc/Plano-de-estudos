# Mapa do CSS
## css/base.css
- Para que serve: temas, tipografia, barra, abertura, grade, foco, movimento reduzido.
- Expõe: --fundo --superficie --destaque --apoio --texto --titulo --leitura --e1..--e5 --arte; .barra .abertura .grade .pular
- Depende de: body[data-tema]
- Usado por: index.html

## css/componentes.css
- Para que serve: componentes das 3 telas.
- Expõe: .bloco(-principal|-lateral|-menor) .campo .saida .acoes .botao(-secundario) .opcoes .opcao .aviso
- Depende de: css/base.css
- Usado por: index.html e telas

## css/tela-mapa.css
- Para que serve: ajustes da tela Mapa.
- Expõe: .erro
- Depende de: base.css, componentes.css
- Usado por: index.html

## css/tela-conteudo.css
- Para que serve: ajustes da tela Conteúdo.
- Expõe: nada novo
- Depende de: base.css, componentes.css
- Usado por: index.html

## css/tela-referencias.css
- Para que serve: ajustes da tela Referências.
- Expõe: nada novo
- Depende de: base.css, componentes.css
- Usado por: index.html

## css/sincronizar.css
- Para que serve: painel de sincronização.
- Expõe: .sincronizar .so-mapa .so-conteudo .so-referencias
- Depende de: base.css, componentes.css
- Usado por: index.html

## css/tela-estante.css
- Para que serve: telas Início e Biblioteca.
- Expõe: .cartoes .cartao .capa .filtros .vazio
- Depende de: base.css, componentes.css
- Usado por: index.html

## css/layout.css
- Para que serve: largura, colunas e responsividade (carregar por último).
- Expõe: .fases .extra
- Depende de: demais CSS
- Usado por: index.html

Atualização: sincronizar.css agora expõe .modal e .botao-config.
