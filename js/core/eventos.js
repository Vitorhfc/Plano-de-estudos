// Avisa as telas quando os dados mudam. Não depende de nenhum arquivo.

const canal = new EventTarget();

/**
 * Registra um ouvinte para o evento `nome`.
 * Devolve uma função que cancela o registro.
 */
export function ouvir(nome, funcao) {
  const tratador = (evento) => funcao(evento.detail);
  canal.addEventListener(nome, tratador);
  return () => canal.removeEventListener(nome, tratador);
}

/** Dispara o evento `nome`, entregando `detalhe` aos ouvintes. */
export function emitir(nome, detalhe = null) {
  canal.dispatchEvent(new CustomEvent(nome, { detail: detalhe }));
}