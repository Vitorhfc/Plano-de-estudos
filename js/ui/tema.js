// Tema e tamanho da fonte, aplicados no <html>.
// Contrato com o CSS: <html data-tema="claro|escuro|sepia"> (tema "auto" = sem o atributo,
// e o CSS segue prefers-color-scheme) e <html style="font-size: N%">.
import { lerConfig, salvarConfig } from '../data/local.js';

// Ordem do ciclo de alternarTema().
const CICLO = ['auto', 'claro', 'sepia', 'escuro'];
const PASSO_MAX = 100;

function aplicar({ tema, tamanhoFonte }) {
  const raiz = document.documentElement;
  if (tema === 'auto') raiz.removeAttribute('data-tema');
  else raiz.dataset.tema = tema;
  raiz.style.fontSize = `${tamanhoFonte}%`;
}

/** Aplica o tema e o tamanho salvos. Chame uma vez ao abrir cada tela. */
export function aplicarTema() {
  const { tema, tamanhoFonte } = lerConfig();
  aplicar({ tema, tamanhoFonte });
  return { tema, tamanhoFonte };
}

/** Passa para o próximo tema (auto -> claro -> sepia -> escuro). Devolve o novo tema. */
export function alternarTema() {
  const { tema, tamanhoFonte } = lerConfig();
  const proximo = CICLO[(CICLO.indexOf(tema) + 1) % CICLO.length];
  aplicar({ tema: proximo, tamanhoFonte });
  // Se o armazenamento falhar, o tema vale só até recarregar e o erro chega a quem chamou.
  return salvarConfig({ tema: proximo }).tema;
}

/**
 * Soma `delta` pontos percentuais ao tamanho da fonte (limite de 80 a 200).
 * Ex.: ajustarFonte(10) aumenta, ajustarFonte(-10) diminui. Devolve o tamanho final.
 */
export function ajustarFonte(delta) {
  const passo = Math.max(-PASSO_MAX, Math.min(PASSO_MAX, Number(delta) || 0));
  const { tema, tamanhoFonte } = lerConfig();
  const novo = salvarConfig({ tamanhoFonte: tamanhoFonte + passo });
  aplicar({ tema, tamanhoFonte: novo.tamanhoFonte });
  return novo.tamanhoFonte;
}
