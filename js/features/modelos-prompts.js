// Regras puras dos prompts e da importação do mapa. Não acessa DOM nem armazenamento.
import { slug } from '../core/util.js';
import { novoModulo } from '../data/modelo.js';

export const VARIAVEIS = Object.freeze({
  materia: 'Nome da matéria',
  objetivo: 'Objetivo ou tipo de prova',
  prioridade: 'Prioridade da matéria',
  dificuldade: 'Sua base na matéria',
  formato: 'Formato de estudo escolhido',
  modulo: 'Título do módulo',
  topicos: 'Tópicos do módulo, um por linha',
  lista_modulos: 'Todos os módulos da matéria, numerados',
});

export const MODELOS = Object.freeze({
  'Mapa de estudo': `Crie um mapa de estudos para a matéria "{{materia}}".
Objetivo: {{objetivo}}. Minha base: {{dificuldade}}.
Divida o conteúdo em quantos módulos forem necessários, do básico ao avançado, cada um com seus tópicos em ordem de estudo.

Responda somente com um JSON neste formato, sem texto antes ou depois:
{
  "materia": "{{materia}}",
  "modulos": [
    { "titulo": "Título do módulo", "topicos": ["Primeiro tópico", "Segundo tópico"] }
  ]
}`,
  'Material do módulo': `Escreva um material didático em português sobre o módulo "{{modulo}}" da matéria "{{materia}}".
Objetivo: {{objetivo}}. Minha base: {{dificuldade}}.
Formato desejado: {{formato}}.

Cubra, nesta ordem:
{{topicos}}

Explique cada tópico com exemplos e termine com exercícios e gabarito comentado.`,
  'Aula guiada': `Seja meu professor de "{{materia}}" e me ensine o módulo "{{modulo}}".
Objetivo: {{objetivo}}. Minha base: {{dificuldade}}.

Tópicos:
{{topicos}}

Ensine um tópico por vez, faça uma pergunta ao final de cada um e só avance depois da minha resposta.`,
});

const PADRAO_VARIAVEL = /\{\{\s*([^{}]*?)\s*\}\}/g;

/** Preenche o modelo. Devolve { texto, problemas }; só use o texto se não houver problemas. */
export function preencher(modelo, valores) {
  const problemas = new Set();
  if (!modelo.trim()) problemas.add('O prompt está vazio.');
  const texto = modelo.replace(PADRAO_VARIAVEL, (trecho, nome) => {
    if (!Object.hasOwn(VARIAVEIS, nome)) problemas.add(`Variável desconhecida: ${trecho}.`);
    else if (!valores[nome]) problemas.add(`Sem valor para ${trecho} (${VARIAVEIS[nome].toLowerCase()}).`);
    else return valores[nome];
    return trecho;
  });
  if (/\{\{|\}\}/.test(modelo.replace(PADRAO_VARIAVEL, ''))) problemas.add('Há chaves {{ }} sem par.');
  return { texto, problemas: [...problemas] };
}

/** Lê a resposta da IA. Devolve { erros, materia, modulos }. */
export function interpretarMapa(resposta) {
  const falha = (...erros) => ({ erros, materia: '', modulos: [] });
  const inicio = resposta.indexOf('{');
  const fim = resposta.lastIndexOf('}');
  if (inicio < 0 || fim < inicio) return falha('Não encontrei um JSON na resposta.');
  let dados;
  try {
    dados = JSON.parse(resposta.slice(inicio, fim + 1));
  } catch {
    return falha('O JSON está incompleto ou mal formado. Peça à IA para reenviar somente o JSON completo.');
  }
  if (!Array.isArray(dados?.modulos) || !dados.modulos.length) {
    return falha('A resposta precisa ter a lista "modulos" com pelo menos um módulo.');
  }

  const erros = [];
  const vistos = new Set();
  const modulos = dados.modulos.map((m, i) => {
    const onde = `Módulo ${i + 1}`;
    const titulo = typeof m?.titulo === 'string' ? m.titulo.trim() : '';
    const topicos = m?.topicos ?? [];
    if (!titulo) erros.push(`${onde}: falta o "titulo".`);
    else if (vistos.has(chave(titulo))) erros.push(`${onde}: título repetido ("${titulo}").`);
    vistos.add(chave(titulo));
    if (!Array.isArray(topicos) || topicos.some((t) => typeof t !== 'string')) {
      erros.push(`${onde}: "topicos" deve ser uma lista de textos.`);
      return null;
    }
    return { titulo, topicos: topicos.map((t) => t.trim()).filter(Boolean) };
  });
  const materia = typeof dados.materia === 'string' ? dados.materia.trim() : '';
  return erros.length ? falha(...erros) : { erros, materia, modulos };
}

/** Comparação de títulos: ignora acentos, maiúsculas e pontuação, mas preserva C, C++ e C#. */
export function chave(titulo) {
  return slug(String(titulo).replace(/\+/g, ' mais ').replace(/#/g, ' sharp ')) || String(titulo).trim();
}

/**
 * Combina os módulos atuais com os importados. O progresso só é mantido quando o título
 * corresponde a exatamente um módulo atual.
 * Devolve { modulos, mantidos, novos, ausentes }.
 */
export function mesclarModulos(atuais, importados, manterAusentes) {
  const porChave = new Map();
  for (const m of atuais) porChave.set(chave(m.titulo), [...(porChave.get(chave(m.titulo)) ?? []), m]);

  const usados = new Set();
  const mantidos = [];
  const novos = [];
  const modulos = importados.map((dados) => {
    const candidatos = porChave.get(chave(dados.titulo)) ?? [];
    const antigo = candidatos.length === 1 ? candidatos[0] : null;
    const modulo = antigo ? { ...antigo, ...dados } : novoModulo(dados);
    if (antigo) usados.add(antigo.id);
    (antigo ? mantidos : novos).push(modulo);
    return modulo;
  });
  const ausentes = atuais.filter((m) => !usados.has(m.id));
  if (manterAusentes) modulos.push(...ausentes);
  return { modulos: modulos.map((m, i) => ({ ...m, ordem: i + 1 })), mantidos, novos, ausentes };
}
