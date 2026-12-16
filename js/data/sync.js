// Mesclagem por atualizadoEm e fila de envios pendentes.
import { CHAVES } from '../core/constantes.js';

/**
 * Vence o atualizadoEm mais recente, item a item.
 * paraLocal: o que o local precisa gravar. paraRemoto: o que o remoto ainda não tem.
 */
export function mesclar(locais = [], remotos = []) {
  const mapa = new Map(locais.map((item) => [item.id, item]));
  const idsRemotos = new Set(remotos.map((item) => item.id));
  const paraLocal = [];
  const paraRemoto = locais.filter((item) => !idsRemotos.has(item.id));
  for (const remoto of remotos) {
    const local = mapa.get(remoto.id);
    if (!local || remoto.atualizadoEm > local.atualizadoEm) {
      mapa.set(remoto.id, remoto);
      paraLocal.push(remoto);
    } else if (local.atualizadoEm > remoto.atualizadoEm) {
      paraRemoto.push(local);
    }
  }
  return { itens: [...mapa.values()], paraLocal, paraRemoto };
}

function lerFila() {
  try {
    const fila = JSON.parse(localStorage.getItem(CHAVES.FILA));
    return Array.isArray(fila) ? fila : [];
  } catch {
    return [];
  }
}

const gravarFila = (fila) => localStorage.setItem(CHAVES.FILA, JSON.stringify(fila));
const chaveDe = (op) => `${op.destino}|${op.tipo}|${op.id ?? ''}`;

/** Operação: { destino, tipo, id? }. Repetidas são unificadas. */
export function enfileirar(operacao) {
  const fila = lerFila().filter((op) => chaveDe(op) !== chaveDe(operacao));
  fila.push({ ...operacao, marca: `${Date.now()}-${Math.random()}` });
  gravarFila(fila);
}

let emAndamento = Promise.resolve();

async function processar(executar) {
  let enviados = 0;
  let erro = null;
  for (const operacao of lerFila()) {
    try {
      await executar(operacao);
      enviados += 1;
      // A marca preserva uma operação reenfileirada durante o envio.
      gravarFila(lerFila().filter((op) => op.marca !== operacao.marca));
    } catch (falha) {
      erro = falha;
      if (falha.offline) break;
    }
  }
  return { enviados, restantes: lerFila().length, erro };
}

/** Executa a fila, uma rodada por vez. O que falhar continua nela. */
export function processarFila(executar) {
  const rodada = emAndamento.then(() => processar(executar));
  emAndamento = rodada.catch(() => {});
  return rodada;
}
