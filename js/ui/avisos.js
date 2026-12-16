// Toasts e estados de uma área: vazio, carregando e erro.

const DURACAO_MS = 4000;
const DURACAO_ERRO_MS = 8000;

let pilha = null;

function criar(tag, classe, texto) {
  const elemento = document.createElement(tag);
  elemento.className = classe;
  if (texto !== undefined) elemento.textContent = texto;
  return elemento;
}

/**
 * Coloca a pilha de toasts na camada superior. Com um diálogo modal aberto,
 * ela precisa estar dentro dele, senão fica sem clique e sem leitura de tela.
 */
function posicionarPilha() {
  if (!pilha) {
    pilha = criar('div', 'toasts');
    pilha.setAttribute('popover', 'manual');
    pilha.setAttribute('aria-live', 'polite');
  }
  const abertos = document.querySelectorAll('dialog[open]');
  const destino = abertos[abertos.length - 1] ?? document.body;
  if (pilha.parentElement !== destino) {
    destino.append(pilha);
    if (destino !== document.body) {
      destino.addEventListener('close', () => {
        if (pilha.childElementCount) posicionarPilha();
      }, { once: true });
    }
  }
  if (pilha.showPopover) {
    if (pilha.matches(':popover-open')) pilha.hidePopover();
    pilha.showPopover();
  }
}

/** Mostra um toast. `tipo`: 'info', 'ok' ou 'erro'. */
export function avisar(mensagem, tipo = 'info') {
  posicionarPilha();
  const toast = criar('div', `toast toast--${tipo}`, String(mensagem));
  if (tipo === 'erro') toast.setAttribute('role', 'alert');
  pilha.append(toast);

  setTimeout(() => {
    toast.remove();
    if (!pilha.childElementCount) pilha.remove();
  }, tipo === 'erro' ? DURACAO_ERRO_MS : DURACAO_MS);
  return toast;
}

function preencher(area, classe, titulo, texto) {
  const bloco = criar('div', classe);
  if (titulo) bloco.append(criar('p', `${classe}__titulo`, titulo));
  if (texto) bloco.append(criar('p', `${classe}__texto`, texto));
  area.replaceChildren(bloco);
  return bloco;
}

/** Substitui o conteúdo de `area` pelo estado vazio. Devolve o bloco criado. */
export function estadoVazio(area, { titulo, texto } = {}) {
  return preencher(area, 'vazio', titulo, texto);
}

/** Substitui o conteúdo de `area` por um erro com orientação. Devolve o bloco criado. */
export function estadoErro(area, { titulo, texto } = {}) {
  const bloco = preencher(area, 'erro', titulo, texto);
  bloco.setAttribute('role', 'alert');
  return bloco;
}

/** Substitui o conteúdo de `area` pelo indicador de carregamento. */
export function carregando(area, texto = 'Carregando…') {
  const bloco = criar('div', 'carregando');
  bloco.setAttribute('role', 'status');
  const roda = criar('span', 'carregando__roda');
  roda.setAttribute('aria-hidden', 'true');
  bloco.append(roda, criar('span', '', texto));
  area.replaceChildren(bloco);
  return bloco;
}
