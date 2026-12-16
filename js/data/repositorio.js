// ÚNICA porta de dados das telas. Grava no local primeiro e depois envia.
import { CHAVES } from '../core/constantes.js';
import { novoId, agora } from '../core/util.js';
import { emitir } from '../core/eventos.js';
import { novoBanco, novoModulo, novaMateria, validarBanco } from './modelo.js';
import { lerBanco, salvarBanco, lerConfig, salvarConfig } from './local.js';
import * as idb from './idb.js';
import * as drive from './drive.js';
import { lerDaPlanilha, salvarNaPlanilha } from './planilha.js';
import { mesclar, enfileirar, processarFila } from './sync.js';
import { importarJSON } from './arquivo-json.js';

export { exportarJSON } from './arquivo-json.js';
export { entrar as entrarGoogle, sair as sairGoogle } from './drive-auth.js';
export { testarConexao } from './planilha.js';
export { listarArquivos } from './idb.js';
export { lerConfig, salvarConfig, lerPrompts, salvarPrompts } from './local.js';

const FONTES = ['local', 'drive', 'planilha'];
const ativos = (lista) => lista.filter((item) => !item.removido);
const avisarMudanca = (tipo, id) => emitir('dados:alterados', { tipo, id });

function fontesPorTela() {
  try {
    return JSON.parse(sessionStorage.getItem(CHAVES.FONTE_TELA)) ?? {};
  } catch {
    return {};
  }
}

export function fonteAtual() {
  const global = lerConfig().fonteDados;
  const daTela = fontesPorTela()[location.pathname];
  return { fonte: daTela ?? global, global, soNestaTela: Boolean(daTela) && daTela !== global };
}

export function definirFonte(fonte, { soNestaTela = false } = {}) {
  if (!FONTES.includes(fonte)) throw new Error('Fonte de dados desconhecida.');
  const telas = fontesPorTela();
  if (soNestaTela) telas[location.pathname] = fonte;
  else {
    delete telas[location.pathname];
    salvarConfig({ fonteDados: fonte });
  }
  sessionStorage.setItem(CHAVES.FONTE_TELA, JSON.stringify(telas));
  avisarMudanca('fonte', fonte);
}

async function sincronizarPlano(destino) {
  let remoto;
  if (destino === 'planilha') remoto = { materias: await lerDaPlanilha(), materiais: [] };
  else {
    const dados = await drive.lerJSON('plano.json');
    const { ok, erros, banco } = validarBanco(dados ?? novoBanco());
    if (!ok) throw new Error(`plano.json do Drive inválido: ${erros[0]}`);
    remoto = banco;
  }
  // Lê o local só depois da rede, para não perder edições feitas enquanto isso.
  const banco = lerBanco();
  const materias = mesclar(banco.materias, remoto.materias);
  const materiais = mesclar(banco.materiais, remoto.materiais);
  if (materias.paraLocal.length || materiais.paraLocal.length) {
    salvarBanco({ ...banco, materias: materias.itens, materiais: materiais.itens, atualizadoEm: agora() });
    avisarMudanca('plano');
  }
  if (destino === 'planilha') {
    for (const materia of materias.paraRemoto) await salvarNaPlanilha(materia);
  } else if (materias.paraRemoto.length || materiais.paraRemoto.length) {
    await drive.salvarJSON('plano.json', {
      ...banco, materias: materias.itens, materiais: materiais.itens, atualizadoEm: agora(),
    });
  }
}

async function sincronizarAnotacoes() {
  const remoto = await drive.lerJSON('anotacoes.json');
  const { paraLocal, paraRemoto, itens } = mesclar(await idb.lerAnotacoes(), remoto?.itens);
  if (paraLocal.length) {
    await idb.salvarAnotacoes(paraLocal);
    avisarMudanca('anotacao');
  }
  if (paraRemoto.length) await drive.salvarJSON('anotacoes.json', { versao: 1, itens });
}

async function enviarMaterial(id) {
  const achar = (banco) => banco.materiais.find((m) => m.id === id);
  const material = achar(lerBanco());
  if (!material || material.removido || material.driveId) return;
  const blob = await idb.lerArquivo(id);
  if (!blob) return;
  const enviado = await drive.enviarArquivo(blob, material.nome);
  const banco = lerBanco();
  Object.assign(achar(banco), { driveId: enviado.id, origem: 'drive', atualizadoEm: agora() });
  salvarBanco(banco);
  enfileirar({ destino: 'drive', tipo: 'plano' });
}

function executar({ destino, tipo, id }) {
  if (tipo === 'arquivo') return enviarMaterial(id);
  if (tipo === 'anotacoes') return sincronizarAnotacoes();
  return sincronizarPlano(destino);
}

/** Envia o que está na fila e emite 'sync:estado' com {enviados, restantes, erro}. */
async function enviarPendentes() {
  let estado = await processarFila(executar);
  // Um arquivo enviado enfileira o plano: roda mais uma vez.
  if (!estado.erro && estado.restantes) estado = await processarFila(executar);
  emitir('sync:estado', estado);
  return estado;
}

function propagar(tipo, id) {
  const { fonte } = fonteAtual();
  if (fonte !== 'drive' && !(fonte === 'planilha' && tipo === 'plano')) return;
  enfileirar({ destino: fonte, tipo, id });
  if (navigator.onLine) enviarPendentes().catch((erro) => emitir('sync:estado', { erro }));
}

/** Sincroniza tudo com a fonte atual (chame a partir de um clique, por causa do login). */
export function sincronizar() {
  const { fonte } = fonteAtual();
  if (fonte === 'drive' || fonte === 'planilha') enfileirar({ destino: fonte, tipo: 'plano' });
  if (fonte === 'drive') enfileirar({ destino: fonte, tipo: 'anotacoes' });
  return enviarPendentes();
}

/** Banco local sem os itens removidos. Lança erro (com erros) se estiver inválido. */
export async function carregar() {
  const banco = lerBanco();
  return { ...banco, materias: ativos(banco.materias), materiais: ativos(banco.materiais) };
}

function gravarItem(colecao, item) {
  const banco = lerBanco();
  const posicao = banco[colecao].findIndex((i) => i.id === item.id);
  if (posicao < 0) banco[colecao].push(item);
  else banco[colecao][posicao] = item;
  banco.atualizadoEm = agora();
  const salvo = salvarBanco(banco)[colecao].find((i) => i.id === item.id);
  avisarMudanca(colecao === 'materias' ? 'materia' : 'material', item.id);
  propagar('plano');
  return salvo;
}

const buscarItem = (colecao, id) => lerBanco()[colecao].find((i) => i.id === id);

export async function salvarMateria(dados) {
  const atual = buscarItem('materias', dados.id);
  const materia = atual ? { ...atual, ...dados } : novaMateria({ ...dados, id: dados.id || novoId() });
  return gravarItem('materias', { ...materia, atualizadoEm: agora() });
}

export async function removerMateria(id) {
  if (buscarItem('materias', id)) await salvarMateria({ id, removido: true });
}

export async function salvarModulo(materiaId, dados) {
  const materia = buscarItem('materias', materiaId);
  if (!materia) throw new Error('Matéria não encontrada. Atualize a tela.');
  const atual = materia.modulos.find((m) => m.id === dados.id);
  const modulo = atual
    ? { ...atual, ...dados }
    : novoModulo({ ordem: materia.modulos.length + 1, ...dados, id: dados.id || novoId() });
  if (!modulo.titulo?.trim()) throw new Error('Dê um título ao módulo.');
  const modulos = atual
    ? materia.modulos.map((m) => (m.id === modulo.id ? modulo : m))
    : [...materia.modulos, modulo];
  return salvarMateria({ id: materiaId, modulos });
}

export async function listarMateriais(materiaId) {
  return ativos(lerBanco().materiais).filter((m) => !materiaId || m.materiaId === materiaId);
}

/** Cria ou atualiza um material; com blob, guarda o arquivo. */
export async function salvarMaterial(dados, blob) {
  const atual = buscarItem('materiais', dados.id);
  const material = {
    posicao: '', percentual: 0, origem: 'local', driveId: null, removido: false,
    ...atual, ...dados, id: dados.id || novoId(), atualizadoEm: agora(),
  };
  if (blob) await idb.salvarArquivo(material.id, blob);
  const salvo = gravarItem('materiais', material);
  if (blob) propagar('arquivo', salvo.id);
  return salvo;
}

export async function removerMaterial(id) {
  if (!buscarItem('materiais', id)) return;
  await salvarMaterial({ id, removido: true });
  await idb.removerArquivo(id);
}

/** Blob do material; baixa do Drive se ainda não estiver no aparelho. */
export async function obterArquivo(id) {
  const local = await idb.lerArquivo(id);
  if (local) return local;
  const driveId = buscarItem('materiais', id)?.driveId;
  if (!driveId) return null;
  const blob = await drive.baixarArquivo(driveId);
  await idb.salvarArquivo(id, blob);
  return blob;
}

export async function listarAnotacoes(materialId) {
  return ativos(await idb.lerAnotacoes(materialId));
}

export async function salvarAnotacao(dados) {
  const anotacao = { removido: false, ...dados, id: dados.id || novoId(), atualizadoEm: agora() };
  await idb.salvarAnotacoes([anotacao]);
  avisarMudanca('anotacao', anotacao.id);
  propagar('anotacoes');
  return anotacao;
}

/** Mescla o backup com o local. substituir: true descarta o local (ex.: banco corrompido). */
export async function importarBackup(arquivo, { substituir = false } = {}) {
  let banco = await importarJSON(arquivo);
  if (!substituir) {
    const local = lerBanco();
    banco = {
      ...local,
      materias: mesclar(local.materias, banco.materias).itens,
      materiais: mesclar(local.materiais, banco.materiais).itens,
      atualizadoEm: agora(),
    };
  }
  salvarBanco(banco);
  avisarMudanca('plano');
  propagar('plano');
}

window.addEventListener('online', () => { enviarPendentes().catch(() => {}); });
