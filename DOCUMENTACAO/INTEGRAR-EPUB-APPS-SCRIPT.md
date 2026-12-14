# Integrar biblioteca EPUB ao Google Apps Script

O ZIP recebido contém o front-end, mas não contém o projeto Apps Script que já atende à planilha. Por isso, a integração do servidor está separada e não altera nem substitui o `doPost` existente.

## 1. Adicionar o arquivo servidor

1. Abra o projeto Apps Script usado pela planilha.
2. Crie um arquivo de script chamado `biblioteca-epub.gs`.
3. Copie o conteúdo de `apps-script/biblioteca-epub.gs` deste projeto.
4. Salve.

## 2. Criar a pasta no Drive

1. No editor do Apps Script, selecione a função `prepararBibliotecaEpub`.
2. Execute uma vez e autorize o acesso ao Google Drive.
3. A função cria a pasta **Biblioteca EPUB - Plano de Estudos** e guarda o ID em Script Properties.
4. Coloque nessa pasta os EPUBs que deseja sincronizar. A pasta não precisa ser pública.

## 3. Conectar as ações ao doPost existente

No `doPost(e)` atual, localize o ponto em que o JSON é interpretado e o token já foi validado. Antes do tratamento das ações antigas, acrescente:

```javascript
if (String(payload.action || '').startsWith('epub_')) {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, data: processarAcaoEpub_(payload) }))
    .setMimeType(ContentService.MimeType.JSON);
}
```

Nesse exemplo, `payload` deve ser o objeto retornado por `JSON.parse(e.postData.contents)`. Se o seu código usa outro nome para esse objeto, ajuste apenas esse identificador. **Não mova nem remova a validação do token**: o bloco precisa ficar depois dela para que as ações do Drive usem exatamente a autenticação existente.

Se o `doPost` atual já possui um `try/catch` que padroniza erros, mantenha o bloco dentro desse fluxo para que exceções de `processarAcaoEpub_` sejam convertidas no formato `{ ok: false, error }` já usado pela API.

## 4. Publicar

1. Salve o projeto Apps Script.
2. Vá em **Implantar > Gerenciar implantações**.
3. Edite a implantação do app da Web e selecione **Nova versão**.
4. Mantenha a mesma URL `/exec` e as permissões já usadas pelo Plano de Estudos.
5. Recarregue o front-end.

## Como funciona

- **Sincronizar:** lista os arquivos `.epub` da pasta do Drive.
- **Enviar EPUB:** valida e envia um arquivo local para a pasta.
- **Abrir livro do Drive:** baixa o EPUB pela API autenticada e guarda uma cópia em cache no IndexedDB para leitura.
- **Abrir local:** continua funcionando como antes.
- A posição de leitura continua salva no navegador atual (IndexedDB), como no leitor original; ela ainda não é sincronizada entre dispositivos.

## Limites e segurança

- O limite conservador de envio/download é 15 MB por EPUB, devido ao transporte base64 pelo Apps Script.
- O código verifica que um arquivo baixado pertence à pasta configurada.
- Não torne a pasta pública. O acesso deve ocorrer pelo Apps Script executado na conta proprietária e protegido pelo token já existente.
- Remover um livro da biblioteca local não apaga o arquivo no Drive.
