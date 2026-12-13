# Plano de Estudos

Front em HTML, CSS e JavaScript puro para a planilha "Plano de Estudos", via Google Apps Script.

## Como usar
1. No Apps Script: Implantar > Nova implantação > App da Web. Executar como: você. Acesso: qualquer pessoa.
2. Copie a URL terminada em `/exec`.
3. Abra o `index.html` (ou use o Live Server).
4. Informe a URL e o token em "Configurar API".

Ao alterar o script, publique uma nova versão da implantação.

## Segurança
O token não está no código; fica no localStorage do seu navegador. Não o versione no Git.

## Importar mapa de tópicos
1. Clique em "Gerar e importar mapa", informe a matéria e copie o prompt.
2. Cole no chat de IA e depois cole a resposta na mesma janela.
3. Confirme. Cada `MÓDULO N` vai para a coluna correspondente.

Para respostas em partes ("CONTINUA NO MÓDULO X"), importe cada parte com o mesmo nome de matéria.
O texto antes do MÓDULO 1 ("Antes de começar") e a verificação de cobertura não são gravados.

## Estudar um módulo
Abra a matéria, expanda "Módulos" e clique em "Copiar prompt de aula". Cole o texto em um chat de IA.

## Preparar a planilha
Cole `apps-script/preparar-colunas.gs` no projeto Apps Script e execute `prepararColunas()` uma vez.

## Progresso
Marque "Concluído" em cada módulo. "Estudar agora" define o tópico atual, em qualquer ordem. Clique em "Salvar matéria" para gravar.

## Estrutura do CSS
O `index.html` carrega só `css/main.css`, que importa os módulos de `base/`, `layout/`, `components/` e `sections/`.
Para criar um estilo novo, coloque-o no módulo da área correspondente (ou crie um arquivo) e registre o `@import` em `css/main.css`.
Cores e medidas ficam em `css/base/tokens.css`. O tema escuro segue a preferência do sistema.
