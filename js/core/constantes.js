// Listas fixas e chaves de armazenamento. Não depende de nenhum arquivo.
// Cada lista é um array congelado de { id, rotulo }:
// "id" é o valor gravado nos dados; "rotulo" é o texto mostrado na tela.

const lista = (pares) =>
  Object.freeze(pares.map(([id, rotulo]) => Object.freeze({ id, rotulo })));

export const PRIORIDADES = lista([
  ['baixa', 'Baixa'],
  ['media', 'Média'],
  ['alta', 'Alta'],
  ['urgente', 'Urgente'],
]);

export const DIFICULDADES = lista([
  ['base-fraca', 'Base fraca'],
  ['muita-dificuldade', 'Muita dificuldade'],
  ['pouca-dificuldade', 'Pouca dificuldade'],
  ['base-forte', 'Base forte'],
]);

export const TIPOS_PROVA = lista([
  ['enem', 'ENEM'],
  ['faculdade', 'Faculdade'],
  ['concursos', 'Concursos'],
  ['enem-faculdade', 'ENEM + Faculdade'],
  ['enem-concursos', 'ENEM + Concursos'],
  ['faculdade-concursos', 'Faculdade + Concursos'],
  ['todos', 'Todos'],
]);

export const STATUS = lista([
  ['iniciado', 'Iniciado'],
  ['estudando', 'Estudando'],
  ['pausado', 'Pausado'],
  ['pendente', 'Pendente'],
  ['cancelado', 'Cancelado'],
  ['finalizado', 'Finalizado'],
]);

export const FORMATOS = lista([
  ['epub', 'EPUB'],
  ['pdf', 'PDF'],
  ['markdown', 'Markdown'],
  ['guiado', 'Guiado (no chat)'],
]);

export const CHAVES = Object.freeze({
  // localStorage
  BANCO: 'pe:banco',
  CONFIG: 'pe:config',
  PROMPTS: 'pe:prompts',
  FILA: 'pe:fila',
  // sessionStorage (fonte de dados escolhida só para a tela atual)
  FONTE_TELA: 'pe:fonte-tela',
  // IndexedDB
  IDB_NOME: 'pe-arquivos',
  IDB_VERSAO: 1,
  IDB_ARQUIVOS: 'arquivos',
  IDB_ANOTACOES: 'anotacoes',
});