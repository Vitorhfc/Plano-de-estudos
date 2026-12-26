/** Plano de Estudos: API em Apps Script (vinculado à planilha). */
const ABAS = {
  Mapas: ['mapa_id','materia','objetivo','premissas','fase_id','fase_nome','objetivo_fase','modulo_id','titulo','descricao','topicos',
          'pre_requisitos','nivel','tipo','prioridade','teste_de_dominio','expandir','pai_mapa_id','pai_modulo_id','status','criado_em'],
  Referencias: ['ref_id','mapa_id','modulo_id','assunto','categoria','titulo','autor','link','nivel','idioma','pago','por_que','status'],
  Arquivos: ['arquivo_id','mapa_id','modulo_id','formato','parte','nome','drive_file_id','link','enviado_em']
};
const STATUS = { Mapas: ['Não iniciado','Estudando','Concluído'], Referencias: ['A ver','Vendo','Visto'] };
const PASTA = 'Plano de Estudos';

/** Corpo: { token, acao, dados } */
function doPost(e) {
  const trava = LockService.getScriptLock();
  try {
    const { token, acao, dados } = JSON.parse(e.postData.contents);
    const esperado = PropertiesService.getScriptProperties().getProperty('TOKEN');
    if (!esperado || token !== esperado) throw new Error('Token inválido.');
    const acoes = { salvarMapa, listarMapas, salvarReferencias, salvarArquivo, listarArquivos };
    if (!Object.prototype.hasOwnProperty.call(acoes, acao)) throw new Error('Ação desconhecida.');
    trava.waitLock(30000);
    return responder({ ok: true, resultado: acoes[acao](dados) });
  } catch (erro) {
    return responder({ ok: false, erro: erro.message });
  } finally {
    trava.releaseLock();
  }
}

const responder = (obj) => ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);

/* ---------- planilha ---------- */

function ler(nome) {
  const [colunas, ...linhas] = SpreadsheetApp.getActive().getSheetByName(nome).getDataRange().getValues();
  return linhas.map((l) => Object.fromEntries(colunas.map((c, i) => [c, l[i]])));
}

// O apóstrofo força texto: evita fórmulas injetadas e "1/2" virar data.
const celula = (v) => (v === undefined || v === null || v === '' ? '' : "'" + v);

function gravar(nome, objetos) {
  if (!objetos.length) return;
  const aba = SpreadsheetApp.getActive().getSheetByName(nome);
  const linhas = objetos.map((o) => ABAS[nome].map((c) => celula(o[c])));
  aba.getRange(aba.getLastRow() + 1, 1, linhas.length, linhas[0].length).setValues(linhas);
}

function remover(nome, condicao) {
  const aba = SpreadsheetApp.getActive().getSheetByName(nome);
  const linhas = ler(nome);
  for (let i = linhas.length - 1; i >= 0; i--) if (condicao(linhas[i])) aba.deleteRow(i + 2);
}

const juntar = (lista) => (lista || []).join('\n');
const separar = (texto) => String(texto || '').split('\n').filter(String);

/* ---------- ações ---------- */

/** dados: item do app { id, criadoEm, pai, mapa }. Regravar mantém o status. */
function salvarMapa(item) {
  if (!item || !item.id || !item.mapa || !Array.isArray(item.mapa.fases)) throw new Error('Mapa inválido.');
  const anteriores = ler('Mapas').filter((l) => l.mapa_id === item.id);
  const status = Object.fromEntries(anteriores.map((l) => [l.modulo_id, l.status]));
  const { mapa, pai } = item;
  const linhas = mapa.fases.flatMap((f) => f.modulos.map((m) => ({
    mapa_id: item.id, materia: mapa.tema, objetivo: mapa.objetivo, premissas: juntar(mapa.premissas),
    fase_id: f.id, fase_nome: f.nome, objetivo_fase: f.objetivo,
    modulo_id: m.id, titulo: m.titulo, descricao: m.descricao, topicos: juntar(m.topicos),
    pre_requisitos: juntar(m.pre_requisitos), nivel: m.nivel, tipo: m.tipo, prioridade: m.prioridade,
    teste_de_dominio: juntar(m.teste_de_dominio), expandir: m.expandir ? 'sim' : 'não',
    pai_mapa_id: pai && pai.mapaId, pai_modulo_id: pai && pai.moduloId,
    status: status[m.id] || 'Não iniciado', criado_em: item.criadoEm
  })));
  remover('Mapas', (l) => l.mapa_id === item.id);
  gravar('Mapas', linhas);
  return { modulos: linhas.length };
}

/** Devolve os mapas no mesmo formato do app. */
function listarMapas() {
  const mapas = {};
  ler('Mapas').forEach((l) => {
    const item = mapas[l.mapa_id] || (mapas[l.mapa_id] = {
      id: l.mapa_id, criadoEm: l.criado_em,
      pai: l.pai_mapa_id ? { mapaId: l.pai_mapa_id, moduloId: l.pai_modulo_id } : null,
      mapa: { tema: l.materia, objetivo: l.objetivo, premissas: separar(l.premissas), fases: [] }
    });
    let fase = item.mapa.fases.find((f) => f.id === l.fase_id);
    if (!fase) item.mapa.fases.push(fase = { id: l.fase_id, nome: l.fase_nome, objetivo: l.objetivo_fase, modulos: [] });
    fase.modulos.push({
      id: l.modulo_id, titulo: l.titulo, descricao: l.descricao, topicos: separar(l.topicos),
      pre_requisitos: separar(l.pre_requisitos), nivel: l.nivel, tipo: l.tipo, prioridade: l.prioridade,
      teste_de_dominio: separar(l.teste_de_dominio), expandir: l.expandir === 'sim'
    });
  });
  return Object.values(mapas);
}

/** dados: { mapa_id, modulo_id, assunto, itens: [{categoria,titulo,autor,link,nivel,idioma,pago,por_que}] } */
function salvarReferencias(d) {
  if (!d || !Array.isArray(d.itens)) throw new Error('Envie "itens".');
  gravar('Referencias', d.itens.map((r) => Object.assign({}, r, {
    ref_id: Utilities.getUuid(), mapa_id: d.mapa_id, modulo_id: d.modulo_id, assunto: d.assunto,
    pago: r.pago ? 'sim' : 'não', status: 'A ver'
  })));
  return { salvas: d.itens.length };
}

function subpasta(mae, nome) {
  const achadas = mae.getFoldersByName(nome);
  return achadas.hasNext() ? achadas.next() : mae.createFolder(nome);
}

/** dados: { mapa_id, modulo_id, parte, nome, base64 } */
function salvarArquivo(d) {
  const tipos = { pdf: 'application/pdf', epub: 'application/epub+zip', md: 'text/markdown' };
  const extensao = String(d.nome).split('.').pop().toLowerCase();
  if (!tipos[extensao]) throw new Error('Use PDF, EPUB ou MD.');
  const modulo = ler('Mapas').find((l) => l.mapa_id === d.mapa_id && l.modulo_id === d.modulo_id);
  if (!modulo) throw new Error('Salve o mapa antes de enviar o arquivo.');

  const raiz = DriveApp.getFolderById(PropertiesService.getScriptProperties().getProperty('PASTA_ID'));
  const pasta = subpasta(subpasta(raiz, String(modulo.materia)), `${modulo.modulo_id} - ${modulo.titulo}`);
  const blob = Utilities.newBlob(Utilities.base64Decode(d.base64), tipos[extensao], d.nome);
  const antigos = pasta.getFilesByName(d.nome);
  const ids = [];
  while (antigos.hasNext()) { const a = antigos.next(); ids.push(a.getId()); a.setTrashed(true); }
  const arquivo = pasta.createFile(blob);

  remover('Arquivos', (l) => ids.indexOf(l.drive_file_id) !== -1);
  gravar('Arquivos', [{
    arquivo_id: Utilities.getUuid(), mapa_id: d.mapa_id, modulo_id: d.modulo_id, formato: extensao.toUpperCase(),
    parte: d.parte || 1, nome: d.nome, drive_file_id: arquivo.getId(), link: arquivo.getUrl(),
    enviado_em: new Date().toISOString()
  }]);
  return { link: arquivo.getUrl() };
}

function listarArquivos() {
  const mapas = ler('Mapas');
  return ler('Arquivos').map((a) => {
    const m = mapas.find((l) => l.mapa_id === a.mapa_id && l.modulo_id === a.modulo_id) || {};
    return Object.assign(a, { materia: m.materia || '', modulo: m.titulo || '' });
  });
}
