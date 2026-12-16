// Backup do mapa (matérias e módulos) em arquivo .json.
import { CHAVES } from '../core/constantes.js';
import { validarBanco } from './modelo.js';
import { lerBanco } from './local.js';

const TAMANHO_MAXIMO = 10 * 1024 * 1024;

function baixar(texto, nome) {
  const url = URL.createObjectURL(new Blob([texto], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = nome;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Baixa o backup. Se o banco salvo estiver inválido, baixa o conteúdo bruto para recuperação. */
export function exportarJSON() {
  let texto;
  let prefixo = 'plano-de-estudos';
  try {
    texto = JSON.stringify(lerBanco(), null, 2);
  } catch (erro) {
    texto = localStorage.getItem(CHAVES.BANCO);
    if (!texto) throw erro;
    prefixo = 'plano-de-estudos-recuperacao';
  }
  const nome = `${prefixo}-${new Date().toISOString().slice(0, 10)}.json`;
  baixar(texto, nome);
  return nome;
}

/** Lê e valida um backup. Não grava nada: quem chama decide substituir ou mesclar. */
export async function importarJSON(arquivo) {
  if (!arquivo) throw new Error('Escolha um arquivo .json.');
  if (arquivo.size > TAMANHO_MAXIMO) {
    throw new Error('Arquivo grande demais para um backup (máximo de 10 MB).');
  }
  let dados;
  try {
    dados = JSON.parse((await arquivo.text()).replace(/^\uFEFF/, ''));
  } catch {
    throw new Error('O arquivo não é um JSON válido. Escolha um backup exportado pelo app.');
  }
  // Evita aceitar um JSON qualquer como se fosse um banco vazio.
  if (!Array.isArray(dados?.materias)) {
    throw new Error('Este JSON não é um backup do Plano de Estudos (falta "materias").');
  }
  const { ok, erros, banco } = validarBanco(dados);
  if (!ok) {
    const erro = new Error(`Backup inválido: ${erros[0]}`);
    erro.erros = erros;
    throw erro;
  }
  return banco;
}
