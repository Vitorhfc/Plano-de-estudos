// Cria e valida os objetos do banco (JSON). Depende de constantes e util.

import { PRIORIDADES, DIFICULDADES, TIPOS_PROVA, STATUS } from '../core/constantes.js';
import { novoId, agora } from '../core/util.js';

const VERSAO = 1;
// Registro sem data perde qualquer disputa de mesclagem por atualizadoEm.
const EPOCA = '1970-01-01T00:00:00.000Z';

const ids = (lista) => lista.map((item) => item.id);
const VALORES = Object.freeze({
  prioridade: ids(PRIORIDADES),
  dificuldade: ids(DIFICULDADES),
  tipoProva: ids(TIPOS_PROVA),
  status: ids(STATUS),
  tipoMaterial: ['pdf', 'epub', 'md'],
  origem: ['local', 'drive'],
  tipoAnotacao: ['grifo', 'marcador', 'nota'],
});
const PADRAO = Object.freeze({
  prioridade: 'media',
  dificuldade: 'base-fraca',
  tipoProva: 'enem',
  status: 'pendente',
});

const ehObjeto = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const ehTexto = (v) => typeof v === 'string';
const limpo = (v) => (ehTexto(v) ? v.trim() : '');
const opcao = (valor, valores, padrao) => (valores.includes(valor) ? valor : padrao);

/* ---------- Criação (aceitam dados parciais e completam com padrões) ---------- */

export function novoBanco() {
  return { versao: VERSAO, atualizadoEm: agora(), materias: [], materiais: [], anotacoes: [] };
}

export function novoModulo(dados = {}) {
  const ordem = Number.isInteger(dados.ordem) && dados.ordem >= 1 ? dados.ordem : 1;
  const topicos = Array.isArray(dados.topicos) ? dados.topicos.map(limpo).filter(Boolean) : [];
  return {
    id: dados.id || novoId(),
    ordem,
    titulo: limpo(dados.titulo),
    topicos,
    concluido: dados.concluido === true,
  };
}

export function novaMateria(dados = {}) {
  const modulos = Array.isArray(dados.modulos)
    ? dados.modulos.map((m, i) => novoModulo({ ...m, ordem: m?.ordem ?? i + 1 }))
    : [];
  return {
    id: dados.id || novoId(),
    nome: limpo(dados.nome),
    prioridade: opcao(dados.prioridade, VALORES.prioridade, PADRAO.prioridade),
    dificuldade: opcao(dados.dificuldade, VALORES.dificuldade, PADRAO.dificuldade),
    tipoProva: opcao(dados.tipoProva, VALORES.tipoProva, PADRAO.tipoProva),
    status: opcao(dados.status, VALORES.status, PADRAO.status),
    moduloAtualId: dados.moduloAtualId ?? null,
    atualizadoEm: dados.atualizadoEm || agora(),
    removido: dados.removido === true,
    modulos,
  };
}

/* ---------- Validação (acumula erros em português, com o caminho do campo) ---------- */

function exigirTexto(obj, campo, onde, erros) {
  const v = obj[campo];
  if (ehTexto(v) && v.trim()) return v;
  erros.push(`${onde}: "${campo}" deve ser um texto não vazio.`);
  return '';
}

function textoOpcional(obj, campo, onde, erros) {
  const v = obj[campo] ?? '';
  if (ehTexto(v)) return v;
  erros.push(`${onde}: "${campo}" deve ser um texto.`);
  return '';
}

function idOuNulo(obj, campo, onde, erros) {
  const v = obj[campo] ?? null;
  if (v === null || (ehTexto(v) && v)) return v;
  erros.push(`${onde}: "${campo}" deve ser um texto ou null.`);
  return null;
}

function escolher(obj, campo, valores, padrao, onde, erros) {
  const v = obj[campo] ?? padrao;
  if (valores.includes(v)) return v;
  erros.push(`${onde}: "${campo}" tem valor inválido (${JSON.stringify(v)}). Aceitos: ${valores.join(', ')}.`);
  return padrao;
}

function booleano(obj, campo, onde, erros) {
  const v = obj[campo] ?? false;
  if (typeof v === 'boolean') return v;
  erros.push(`${onde}: "${campo}" deve ser verdadeiro ou falso.`);
  return false;
}

function dataIso(obj, onde, erros) {
  const v = obj.atualizadoEm ?? EPOCA;
  if (ehTexto(v) && !Number.isNaN(Date.parse(v))) return v;
  erros.push(`${onde}: "atualizadoEm" deve ser uma data ISO 8601.`);
  return EPOCA;
}

function lista(obj, campo, onde, erros) {
  const v = obj[campo] ?? [];
  if (Array.isArray(v)) return v;
  erros.push(`${onde}: "${campo}" deve ser uma lista.`);
  return [];
}

function cada(itens, onde, erros, validar) {
  return itens
    .map((item, i) => {
      const local = `${onde}[${i}]`;
      if (ehObjeto(item)) return validar(item, local, erros);
      erros.push(`${local}: deve ser um objeto.`);
      return null;
    })
    .filter(Boolean);
}

function validarModulo(m, onde, erros) {
  const topicos = lista(m, 'topicos', onde, erros);
  if (topicos.some((t) => !ehTexto(t))) erros.push(`${onde}: "topicos" deve conter só textos.`);
  if (!Number.isInteger(m.ordem) || m.ordem < 1) {
    erros.push(`${onde}: "ordem" deve ser um número inteiro a partir de 1.`);
  }
  return {
    id: exigirTexto(m, 'id', onde, erros),
    ordem: m.ordem,
    titulo: exigirTexto(m, 'titulo', onde, erros),
    topicos: topicos.filter(ehTexto),
    concluido: booleano(m, 'concluido', onde, erros),
  };
}

function validarMateria(m, onde, erros) {
  const modulos = cada(lista(m, 'modulos', onde, erros), `${onde}.modulos`, erros, validarModulo);
  modulos.sort((a, b) => a.ordem - b.ordem);
  const atual = idOuNulo(m, 'moduloAtualId', onde, erros);
  return {
    id: exigirTexto(m, 'id', onde, erros),
    nome: exigirTexto(m, 'nome', onde, erros),
    prioridade: escolher(m, 'prioridade', VALORES.prioridade, PADRAO.prioridade, onde, erros),
    dificuldade: escolher(m, 'dificuldade', VALORES.dificuldade, PADRAO.dificuldade, onde, erros),
    tipoProva: escolher(m, 'tipoProva', VALORES.tipoProva, PADRAO.tipoProva, onde, erros),
    status: escolher(m, 'status', VALORES.status, PADRAO.status, onde, erros),
    // Aponta para módulo que não existe mais? Volta a "nenhum".
    moduloAtualId: modulos.some((x) => x.id === atual) ? atual : null,
    atualizadoEm: dataIso(m, onde, erros),
    removido: booleano(m, 'removido', onde, erros),
    modulos,
  };
}

function validarMaterial(m, onde, erros) {
  const percentual = m.percentual ?? 0;
  if (typeof percentual !== 'number' || !(percentual >= 0 && percentual <= 100)) {
    erros.push(`${onde}: "percentual" deve ser um número de 0 a 100.`);
  }
  return {
    id: exigirTexto(m, 'id', onde, erros),
    materiaId: exigirTexto(m, 'materiaId', onde, erros),
    moduloId: idOuNulo(m, 'moduloId', onde, erros),
    nome: exigirTexto(m, 'nome', onde, erros),
    tipo: escolher(m, 'tipo', VALORES.tipoMaterial, undefined, onde, erros),
    origem: escolher(m, 'origem', VALORES.origem, 'local', onde, erros),
    driveId: idOuNulo(m, 'driveId', onde, erros),
    posicao: textoOpcional(m, 'posicao', onde, erros),
    percentual,
    atualizadoEm: dataIso(m, onde, erros),
    removido: booleano(m, 'removido', onde, erros),
  };
}

function validarAnotacao(a, onde, erros) {
  const ancora = a.ancora ?? {};
  if (!ehObjeto(ancora)) erros.push(`${onde}: "ancora" deve ser um objeto.`);
  return {
    id: exigirTexto(a, 'id', onde, erros),
    materialId: exigirTexto(a, 'materialId', onde, erros),
    tipo: escolher(a, 'tipo', VALORES.tipoAnotacao, undefined, onde, erros),
    cor: textoOpcional({ cor: a.cor ?? 'amarelo' }, 'cor', onde, erros),
    ancora: ehObjeto(ancora) ? ancora : {},
    trecho: textoOpcional(a, 'trecho', onde, erros),
    nota: textoOpcional(a, 'nota', onde, erros),
    atualizadoEm: dataIso(a, onde, erros),
    removido: booleano(a, 'removido', onde, erros),
  };
}

/**
 * Valida (e normaliza) um banco vindo de arquivo, localStorage, Drive ou planilha.
 * Devolve { ok, erros, banco }: `banco` é null quando há erros.
 */
export function validarBanco(dados) {
  if (!ehObjeto(dados)) {
    return { ok: false, erros: ['O conteúdo não é um banco válido (esperado um objeto JSON).'], banco: null };
  }
  const erros = [];
  if (!Number.isInteger(dados.versao)) {
    erros.push('"versao" ausente ou inválida.');
  } else if (dados.versao > VERSAO) {
    erros.push(`A versão ${dados.versao} é mais nova que a suportada (${VERSAO}). Atualize o aplicativo.`);
  }
  const banco = {
    versao: VERSAO,
    atualizadoEm: dataIso(dados, 'banco', erros),
    materias: cada(lista(dados, 'materias', 'banco', erros), 'materias', erros, validarMateria),
    materiais: cada(lista(dados, 'materiais', 'banco', erros), 'materiais', erros, validarMaterial),
    anotacoes: cada(lista(dados, 'anotacoes', 'banco', erros), 'anotacoes', erros, validarAnotacao),
  };
  return erros.length ? { ok: false, erros, banco: null } : { ok: true, erros: [], banco };
}