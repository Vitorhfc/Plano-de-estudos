// IndexedDB: binários dos materiais e anotações. Depende de constantes.
// Todas as funções devolvem Promise e rejeitam com Error de mensagem em português.
// Não emite eventos e não filtra "removido": isso é do repositorio.js.

import { CHAVES } from '../core/constantes.js';

const ARQUIVOS = CHAVES.IDB_ARQUIVOS;
const ANOTACOES = CHAVES.IDB_ANOTACOES;
const INDICE_MATERIAL = 'materialId';

let conexao = null;

function erro(mensagem, causa) {
  return new Error(mensagem, { cause: causa });
}

function mensagemDe(causa) {
  if (causa?.name === 'QuotaExceededError') {
    return 'Sem espaço no navegador para guardar os arquivos. Libere espaço ou apague materiais antigos.';
  }
  return 'Não foi possível acessar o armazenamento de arquivos do navegador.';
}

function abrir() {
  if (conexao) return conexao;
  conexao = new Promise((resolve, reject) => {
    if (!globalThis.indexedDB) {
      reject(erro('Este navegador não oferece armazenamento de arquivos (IndexedDB). Use outro navegador.'));
      return;
    }
    const pedido = globalThis.indexedDB.open(CHAVES.IDB_NOME, CHAVES.IDB_VERSAO);
    pedido.onupgradeneeded = () => {
      const db = pedido.result;
      if (!db.objectStoreNames.contains(ARQUIVOS)) {
        db.createObjectStore(ARQUIVOS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(ANOTACOES)) {
        const loja = db.createObjectStore(ANOTACOES, { keyPath: 'id' });
        loja.createIndex(INDICE_MATERIAL, 'materialId');
      }
    };
    pedido.onsuccess = () => {
      const db = pedido.result;
      db.onversionchange = () => {
        db.close();
        conexao = null;
      };
      db.onclose = () => {
        conexao = null;
      };
      resolve(db);
    };
    pedido.onerror = () => reject(erro(mensagemDe(pedido.error), pedido.error));
    pedido.onblocked = () => reject(erro('Feche as outras abas do Plano de Estudos e tente de novo.'));
  });
  // Se falhar, a próxima chamada tenta abrir de novo.
  conexao.catch(() => {
    conexao = null;
  });
  return conexao;
}

/**
 * Executa `acao(...lojas)` numa transação e resolve ao concluí-la.
 * Se `acao` devolver um IDBRequest, o resultado dele é o valor da Promise.
 */
function transacao(nomesLojas, modo, acao) {
  return abrir().then(
    (db) =>
      new Promise((resolve, reject) => {
        let resultado;
        let tx;
        try {
          tx = db.transaction(nomesLojas, modo);
          const saida = acao(...nomesLojas.map((nome) => tx.objectStore(nome)));
          if (saida instanceof IDBRequest) {
            saida.onsuccess = () => {
              resultado = saida.result;
            };
          } else {
            resultado = saida;
          }
        } catch (causa) {
          if (causa?.name === 'InvalidStateError') conexao = null;
          try {
            tx?.abort();
          } catch {
            // transação já encerrada
          }
          reject(erro(mensagemDe(causa), causa));
          return;
        }
        tx.oncomplete = () => resolve(resultado);
        tx.onabort = () => reject(erro(mensagemDe(tx.error), tx.error));
      }),
  );
}

const idValido = (id) => typeof id === 'string' && id.length > 0;

/* ---------- Arquivos dos materiais ---------- */

/** Guarda (ou substitui) o arquivo do material `id`. */
export function salvarArquivo(id, blob) {
  if (!idValido(id)) return Promise.reject(erro('Identificador do arquivo inválido.'));
  if (!(blob instanceof Blob)) return Promise.reject(erro('Arquivo inválido: esperado um arquivo ou Blob.'));
  return transacao([ARQUIVOS], 'readwrite', (loja) => {
    loja.put({
      id,
      blob,
      tamanho: blob.size,
      tipo: blob.type,
      atualizadoEm: new Date().toISOString(),
    });
  }).then(() => undefined);
}

/** Devolve o Blob do material `id`, ou null se não existir. */
export function lerArquivo(id) {
  if (!idValido(id)) return Promise.resolve(null);
  return transacao([ARQUIVOS], 'readonly', (loja) => loja.get(id)).then((registro) => registro?.blob ?? null);
}

/** Lista os arquivos guardados, sem o conteúdo: [{ id, tamanho, tipo, atualizadoEm }]. */
export function listarArquivos() {
  return transacao([ARQUIVOS], 'readonly', (loja) => loja.getAll()).then((registros) =>
    (registros ?? []).map(({ id, tamanho, tipo, atualizadoEm }) => ({ id, tamanho, tipo, atualizadoEm })),
  );
}

/** Apaga o arquivo do material `id` (não falha se ele não existir). */
export function removerArquivo(id) {
  if (!idValido(id)) return Promise.resolve();
  return transacao([ARQUIVOS], 'readwrite', (loja) => {
    loja.delete(id);
  }).then(() => undefined);
}

/* ---------- Anotações ---------- */

/**
 * Anotações de um material (`materialId`) ou, sem argumento, todas.
 * Inclui as marcadas com `removido: true`: o filtro é do repositorio.js.
 */
export function lerAnotacoes(materialId) {
  return transacao([ANOTACOES], 'readonly', (loja) =>
    materialId === undefined ? loja.getAll() : loja.index(INDICE_MATERIAL).getAll(materialId),
  ).then((lista) => lista ?? []);
}

/** Grava (insere ou substitui por `id`) uma lista de anotações numa só transação. Devolve a quantidade. */
export function salvarAnotacoes(lista) {
  if (!Array.isArray(lista)) return Promise.reject(erro('Anotações inválidas: esperada uma lista.'));
  if (lista.some((a) => !a || !idValido(a.id) || !idValido(a.materialId))) {
    return Promise.reject(erro('Anotação inválida: "id" e "materialId" são obrigatórios.'));
  }
  if (!lista.length) return Promise.resolve(0);
  return transacao([ANOTACOES], 'readwrite', (loja) => {
    lista.forEach((anotacao) => loja.put(anotacao));
  }).then(() => lista.length);
}
