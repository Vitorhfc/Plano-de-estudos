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
1. Abra a matéria. Só aparecem os módulos que têm conteúdo; para criar um à mão, use "Adicionar módulo".
2. Clique no botão grande **Gerar conteúdo da aula**. Ele usa o módulo do "Tópico atual" (ou o primeiro pendente) e copia um prompt que pede à IA todo o conteúdo do módulo em **um arquivo .epub**.
3. Cole o prompt em um chat de IA que crie arquivos e baixe o .epub.
4. Clique em **Ler EPUB** (topo da página) e abra o arquivo.

## Ler EPUB
A tela "Ler EPUB" tem biblioteca e leitor. Funciona offline, sem bibliotecas externas.
- Abra um .epub pelo botão ou arrastando o arquivo para a tela. Os livros ficam salvos neste navegador (IndexedDB), com o capítulo e o ponto onde você parou.
- A biblioteca também pode sincronizar com uma pasta privada do Google Drive. Use **Enviar EPUB** para subir um livro e **Sincronizar** para listar os arquivos que já estão na pasta.
- Para ativar o Drive, siga `DOCUMENTACAO/INTEGRAR-EPUB-APPS-SCRIPT.md` e adicione `apps-script/biblioteca-epub.gs` ao projeto Apps Script existente. O ZIP do front-end não contém o `doPost` original, então a extensão precisa ser conectada após a validação do token.
- Sumário, capítulo anterior/próximo (também pelas setas do teclado), tamanho da letra e tema (automático, claro, escuro, sépia).
- Esc volta uma tela. Aceita EPUB 2 e 3. Scripts e estilos do livro são ignorados; o texto usa o estilo do leitor.

## Preparar a planilha
Cole `apps-script/preparar-colunas.gs` no projeto Apps Script e execute `prepararColunas()` uma vez.

## Progresso
Marque "Concluído" em cada módulo. "Estudar agora" define o tópico atual (e o módulo do botão de gerar aula), em qualquer ordem. Clique em "Salvar matéria" para gravar.

## Estrutura do CSS
O `index.html` carrega só `css/main.css`, que importa os módulos de `base/`, `layout/`, `components/` e `sections/`.
Para criar um estilo novo, coloque-o no módulo da área correspondente (ou crie um arquivo) e registre o `@import` em `css/main.css`.
Cores e medidas ficam em `css/base/tokens.css`. O tema escuro segue a preferência do sistema.
