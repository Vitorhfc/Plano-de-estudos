# Grifos, marcadores e notas

## Ativar a sincronização (uma vez)
1. No Apps Script, crie um arquivo e cole `apps-script/anotacoes-epub.gs`.
2. Em **Serviços > +**, adicione **Drive API**.
3. No `doPost`, depois da validação do token, trate a ação `epub_atualizar` do mesmo jeito que `epub_baixar`,
   devolvendo `{ ok: true, data: epubAtualizar_(corpo.fileId, corpo.base64) }` (ajuste os nomes aos do seu código).
4. **Implantar > Gerenciar implantações > Editar > Nova versão**.

## Como funciona
- As anotações ficam em `META-INF/anotacoes.json` dentro do EPUB; os grifos também viram `<mark>` nos capítulos.
- Outros leitores podem mostrar os grifos, mas não a lista de marcadores e notas.
- Sem conexão, fica salvo no navegador e é enviado depois. Conflitos: vale a alteração mais recente de cada item.
- A posição de leitura continua local.
