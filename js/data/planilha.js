// Adaptador do Web App do Apps Script (só matérias e módulos).
import { lerConfig } from './local.js';
import { novoBanco, validarBanco } from './modelo.js';

function configuracao() {
  const { urlPlanilha, chavePlanilha } = lerConfig();
  if (!urlPlanilha || !chavePlanilha) {
    throw new Error('Informe a URL e a chave da planilha nas configurações.');
  }
  return { url: new URL(urlPlanilha), chave: chavePlanilha };
}

async function pedir(url, opcoes) {
  let resposta;
  try {
    resposta = await fetch(url, opcoes);
  } catch {
    throw Object.assign(new Error('Sem conexão com a planilha. Verifique a internet e a URL.'), { offline: true });
  }
  if (!resposta.ok) throw new Error(`A planilha respondeu com erro ${resposta.status}.`);
  let dados;
  try {
    dados = await resposta.json();
  } catch {
    throw new Error('Resposta inválida. Confira a URL e se o Web App está publicado.');
  }
  if (dados?.erro) throw new Error(`Planilha: ${dados.erro}`);
  return dados;
}

/** Devolve as matérias da planilha, já validadas. */
export async function lerDaPlanilha() {
  const { url, chave } = configuracao();
  url.searchParams.set('chave', chave);
  const dados = await pedir(url);
  if (!Array.isArray(dados?.materias)) throw new Error('A planilha não devolveu a lista de matérias.');
  const { ok, erros, banco } = validarBanco({ ...novoBanco(), materias: dados.materias });
  if (!ok) throw Object.assign(new Error(`Planilha com dados inválidos: ${erros[0]}`), { erros });
  return banco.materias;
}

/** Cria ou atualiza a linha da matéria (exclusão vai como removido: true). */
export async function salvarNaPlanilha(materia) {
  const { url, chave } = configuracao();
  await pedir(url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ acao: 'salvar', materia, chave }),
  });
}

export async function testarConexao() {
  await lerDaPlanilha();
  return true;
}
