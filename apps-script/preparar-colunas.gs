// Cole no projeto Apps Script e execute prepararColunas() uma vez.
// Padroniza "Tópico atual" e cria as colunas "CONCLUÍDO 1" a "CONCLUÍDO 18" que faltarem.
function prepararColunas() {
  const sh = sheet_();
  const headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(h => String(h).trim());

  const i = headers.findIndex(h => /^t[óo]pi\S* atual$/i.test(h));
  if (i >= 0) sh.getRange(1, i + 1).setValue('Tópico atual');
  else novaColuna_(sh, 'Tópico atual');

  const linhas = sh.getLastRow() - 1;
  for (let n = 1; n <= MAX_MODULOS; n++) {
    const nome = 'CONCLUÍDO ' + n;
    if (headers.indexOf(nome) >= 0) continue;
    const col = novaColuna_(sh, nome);
    if (linhas > 0) sh.getRange(2, col, linhas, 1).insertCheckboxes();
  }
}

function novaColuna_(sh, nome) {
  // A posição é calculada antes: a coluna inserida herda as caixas e altera getLastColumn()
  const ultima = sh.getLastColumn();
  sh.insertColumnAfter(ultima);
  const col = ultima + 1;
  sh.getRange(1, col, sh.getMaxRows(), 1).clearDataValidations().clearContent();
  sh.getRange(1, col).setValue(nome);
  return col;
}

// Execute uma vez para apagar as colunas sem título criadas entre as CONCLUÍDO
function removerColunasVazias() {
  const sh = sheet_();
  const valores = sh.getDataRange().getValues();
  const headers = valores[0].map(h => String(h).trim());
  const inicio = headers.indexOf('CONCLUÍDO 1');
  if (inicio < 0) return;
  for (let c = headers.length - 1; c > inicio; c--) {
    const vazia = !headers[c] && valores.slice(1).every(r => r[c] === '' || r[c] === false);
    if (vazia) sh.deleteColumn(c + 1);
  }
}
