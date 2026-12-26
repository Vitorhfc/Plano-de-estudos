/** Primeiro uso e ajustes. Usa ABAS, STATUS e PASTA do Codigo.gs. */

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Plano de Estudos')
    .addItem('Configurar planilha', 'configurar')
    .addItem('Alterar pasta do Drive', 'alterarPasta')
    .addItem('Ver pasta e token', 'verConfiguracao')
    .addToUi();
}

/** Pode rodar mais de uma vez: não apaga dados nem troca pasta ou token. */
function configurar() {
  const planilha = SpreadsheetApp.getActive();
  Object.entries(ABAS).forEach(([nome, colunas]) => {
    const aba = planilha.getSheetByName(nome) || planilha.insertSheet(nome);
    aba.getRange(1, 1, 1, colunas.length).setValues([colunas]).setFontWeight('bold');
    aba.setFrozenRows(1);
    if (!STATUS[nome]) return;
    const regra = SpreadsheetApp.newDataValidation().requireValueInList(STATUS[nome], true).build();
    aba.getRange(2, colunas.indexOf('status') + 1, aba.getMaxRows() - 1).setDataValidation(regra);
  });
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('PASTA_ID')) props.setProperty('PASTA_ID', DriveApp.createFolder(PASTA).getId());
  if (!props.getProperty('TOKEN')) props.setProperty('TOKEN', Utilities.getUuid());
  Logger.log('TOKEN: ' + props.getProperty('TOKEN'));
  planilha.toast('Planilha configurada.');
}

/** Pede o link ou ID da pasta de destino. */
function alterarPasta() {
  const ui = SpreadsheetApp.getUi();
  const resposta = ui.prompt('Pasta do Drive', 'Cole o link ou o ID da pasta:', ui.ButtonSet.OK_CANCEL);
  if (resposta.getSelectedButton() !== ui.Button.OK) return;
  const texto = resposta.getResponseText().trim();
  const achado = texto.match(/folders\/([\w-]+)/) || texto.match(/^([\w-]{10,})$/);
  if (!achado) return ui.alert('Link ou ID inválido.');
  let pasta;
  try { pasta = DriveApp.getFolderById(achado[1]); }
  catch (erro) { return ui.alert('Pasta não encontrada ou sem acesso.'); }
  PropertiesService.getScriptProperties().setProperty('PASTA_ID', pasta.getId());
  ui.alert(`Os próximos arquivos irão para "${pasta.getName()}".`);
}

function verConfiguracao() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('PASTA_ID'), token = props.getProperty('TOKEN');
  const ui = SpreadsheetApp.getUi();
  if (!id || !token) return ui.alert('Rode "Configurar planilha" primeiro.');
  ui.alert(`Pasta: ${DriveApp.getFolderById(id).getUrl()}\n\nToken: ${token}`);
}
