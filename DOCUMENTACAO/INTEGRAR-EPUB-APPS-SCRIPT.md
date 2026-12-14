# Integração da biblioteca EPUB com Google Drive

O front-end já chama três ações na API existente: `epub_listar`, `epub_enviar` e `epub_baixar`. O arquivo `apps-script/PlanoDeEstudos-integrado.gs` contém o código da planilha fornecido pelo usuário, preservado e ampliado com essas três ações e as funções do Google Drive.

## 1. Segurança: troque o token exposto

O token anterior foi compartilhado em uma conversa e deve ser considerado comprometido. Gere um novo token forte (por exemplo, uma sequência aleatória de pelo menos 32 bytes), substitua `COLOQUE_AQUI_UM_NOVO_TOKEN_FORTE` no arquivo integrado e atualize o mesmo token na configuração da API do front-end. Não reutilize o token antigo.

## 2. Atualizar o Apps Script

1. Faça uma cópia de segurança do código atual.
2. No projeto Apps Script vinculado à planilha, abra o arquivo que contém o código enviado.
3. Para evitar funções duplicadas, substitua o conteúdo desse arquivo pelo conteúdo de `apps-script/PlanoDeEstudos-integrado.gs`. Se houver outros arquivos `.gs` com funções adicionais que você não compartilhou, mantenha-os e confira se não há nomes duplicados.
4. Salve o projeto.
5. No seletor de funções, escolha `prepararBibliotecaEpub` e clique em **Executar**.
6. Autorize o acesso ao Google Drive. A função cria a pasta privada **Biblioteca EPUB - Plano de Estudos** e guarda seu ID nas propriedades do script.
7. Abra o Google Drive e coloque nessa pasta os EPUBs que deseja sincronizar.

## 3. Atualizar a implantação

1. No Apps Script, vá a **Implantar > Gerenciar implantações**.
2. Edite a implantação do tipo app da Web.
3. Selecione **Nova versão** e mantenha a URL `/exec` usada pelo front-end.
4. Preserve as permissões de execução e acesso já necessárias à integração atual. O script deve executar com a conta que tem acesso à pasta privada do Drive.
5. Atualize o token na configuração do Plano de Estudos e recarregue a aplicação.

## 4. Usar

- **Sincronizar:** lista os arquivos `.epub` existentes na pasta do Drive.
- **Enviar EPUB:** envia um EPUB local para a mesma pasta.
- **Abrir:** baixa o livro pela API autenticada e mantém uma cópia em cache no IndexedDB.
- **Arquivos adicionados diretamente ao Drive:** aparecem ao clicar em sincronizar.
- A abertura de EPUB local continua disponível.

## 5. Limites e observações

- O limite de envio e download está configurado em 15 MB por EPUB para manter o transporte base64 dentro de limites conservadores do Apps Script.
- A pasta do Drive não deve ser compartilhada publicamente. As operações passam pelo Apps Script e pelo token.
- A API valida que o arquivo solicitado pertence à pasta da biblioteca.
- O progresso de leitura permanece local no navegador; ainda não é sincronizado entre dispositivos.
- Esta integração não foi executada na conta Google do usuário. A autorização do Drive, a atualização da implantação e o teste real dependem da conta proprietária.
