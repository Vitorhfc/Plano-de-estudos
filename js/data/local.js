// LocalStorage: mapa de estudos, configurações e prompts editados.
// Depende de constantes e modelo. Não emite eventos (isso é do repositorio.js).

import { CHAVES, FORMATOS } from '../core/constantes.js';
import { novoBanco, validarBanco } from './modelo.js';

const FONTES_DADOS = ['local', 'drive', 'planilha'];
const TEMAS = ['auto', 'claro', 'escuro', 'sepia'];
const TAMANHO_MIN = 80;
const TAMANHO_MAX = 200;

// fonteDados '' = ainda não escolhida (exigirFonte() abre a escolha).
const CONFIG_PADRAO = Object.freeze({
  fonteDados: '',
  formato: 'epub',
  clientId: '',
  urlPlanilha: '',
  chavePlanilha: '',
  tema: 'auto',
  tamanhoFonte: 100,
});

const ehObjeto = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

function erro(mensagem, causa, erros) {
  const e = new Error(mensagem, { cause: causa });
  if (erros) e.erros = erros;
  return e;
}

/* ---------- Acesso ao localStorage (com mensagens em português) ---------- */

function lerTexto(chave) {
  try {
    return globalThis.localStorage.getItem(chave);
  } catch (causa) {
    throw erro(
      'O navegador bloqueou o armazenamento local. Libere o armazenamento do site ou saia da janela anônima.',
      causa,
    );
  }
}

function escreverTexto(chave, texto) {
  try {
    globalThis.localStorage.setItem(chave, texto);
  } catch (causa) {
    const cheio = causa?.name === 'QuotaExceededError';
    throw erro(
      cheio
        ? 'Sem espaço no navegador para salvar. Exporte um backup JSON e libere espaço.'
        : 'Não foi possível salvar no navegador. O armazenamento pode estar bloqueado.',
      causa,
    );
  }
}

/** Lê e converte JSON. Devolve undefined se a chave não existe; lança se estiver corrompido. */
function lerJson(chave) {
  const bruto = lerTexto(chave);
  if (bruto === null) return undefined;
  try {
    return JSON.parse(bruto);
  } catch (causa) {
    throw erro(`Os dados salvos em "${chave}" estão corrompidos.`, causa, ['O texto salvo não é JSON válido.']);
  }
}

/* ---------- Mapa de estudos ---------- */

/**
 * Devolve o banco salvo (já validado) ou um banco vazio se nunca foi salvo.
 * Se o conteúdo salvo estiver inválido, LANÇA um Error com `erros` (lista em português)
 * e não altera nada, para que o usuário possa exportar ou corrigir antes de sobrescrever.
 */
export function lerBanco() {
  const dados = lerJson(CHAVES.BANCO);
  if (dados === undefined) return novoBanco();
  const resultado = validarBanco(dados);
  if (!resultado.ok) {
    throw erro(
      'Os dados salvos neste navegador estão inválidos e não foram alterados. Exporte um backup ou importe outro arquivo.',
      undefined,
      resultado.erros,
    );
  }
  return resultado.banco;
}

/** Valida e grava o banco. Devolve o banco normalizado que foi gravado. */
export function salvarBanco(banco) {
  const resultado = validarBanco(banco);
  if (!resultado.ok) {
    throw erro('Não foi possível salvar: há dados inválidos no mapa de estudos.', undefined, resultado.erros);
  }
  escreverTexto(CHAVES.BANCO, JSON.stringify(resultado.banco));
  return resultado.banco;
}

/* ---------- Configurações ---------- */

function normalizarConfig(dados) {
  const d = ehObjeto(dados) ? dados : {};
  const texto = (v) => (typeof v === 'string' ? v.trim() : '');
  const tamanho = typeof d.tamanhoFonte === 'number' && Number.isFinite(d.tamanhoFonte)
    ? Math.min(TAMANHO_MAX, Math.max(TAMANHO_MIN, Math.round(d.tamanhoFonte)))
    : CONFIG_PADRAO.tamanhoFonte;
  return {
    fonteDados: FONTES_DADOS.includes(d.fonteDados) ? d.fonteDados : CONFIG_PADRAO.fonteDados,
    formato: FORMATOS.some((f) => f.id === d.formato) ? d.formato : CONFIG_PADRAO.formato,
    clientId: texto(d.clientId),
    urlPlanilha: texto(d.urlPlanilha),
    chavePlanilha: texto(d.chavePlanilha),
    tema: TEMAS.includes(d.tema) ? d.tema : CONFIG_PADRAO.tema,
    tamanhoFonte: tamanho,
  };
}

/** Configurações completas. Se estiverem ausentes ou corrompidas, devolve os padrões. */
export function lerConfig() {
  try {
    return normalizarConfig(lerJson(CHAVES.CONFIG));
  } catch {
    return normalizarConfig({});
  }
}

/** Mescla `mudancas` (parcial) na configuração atual, grava e devolve a configuração completa. */
export function salvarConfig(mudancas = {}) {
  const config = normalizarConfig({ ...lerConfig(), ...(ehObjeto(mudancas) ? mudancas : {}) });
  escreverTexto(CHAVES.CONFIG, JSON.stringify(config));
  return config;
}

/* ---------- Prompts editados ---------- */

/** Objeto { nomeDoPrompt: texto } com os prompts que o usuário editou. Vazio se não houver. */
export function lerPrompts() {
  let dados;
  try {
    dados = lerJson(CHAVES.PROMPTS);
  } catch {
    return {};
  }
  if (!ehObjeto(dados)) return {};
  return Object.fromEntries(Object.entries(dados).filter(([, v]) => typeof v === 'string'));
}

/** Grava o objeto { nomeDoPrompt: texto } inteiro (para restaurar um, grave sem a chave dele). */
export function salvarPrompts(prompts) {
  const limpo = ehObjeto(prompts)
    ? Object.fromEntries(Object.entries(prompts).filter(([, v]) => typeof v === 'string'))
    : {};
  escreverTexto(CHAVES.PROMPTS, JSON.stringify(limpo));
  return limpo;
}