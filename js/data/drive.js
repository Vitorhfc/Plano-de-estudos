// Pasta "Plano de Estudos" no Drive: JSONs do app e materiais.
import { obterToken, sair } from './drive-auth.js';

const API = 'https://www.googleapis.com/drive/v3/files';
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3/files';
const TIPO_PASTA = 'application/vnd.google-apps.folder';
const CAMPOS = 'id,name,size,modifiedTime';
const MIMES = { pdf: 'application/pdf', epub: 'application/epub+zip', md: 'text/markdown' };

let pastas = null;
let filaJSON = Promise.resolve();

function falha(mensagem, extras) {
  return Object.assign(new Error(mensagem), extras);
}

async function pedir(url, opcoes = {}) {
  const token = await obterToken();
  let resposta;
  try {
    resposta = await fetch(url, {
      ...opcoes,
      headers: { ...opcoes.headers, Authorization: `Bearer ${token}` },
    });
  } catch {
    throw falha('Sem conexão com o Google Drive. Verifique a internet.', { offline: true });
  }
  if (resposta.ok) return resposta;
  const { status } = resposta;
  if (status === 401) sair();
  if (status === 401 || status === 404) pastas = null;
  const mensagens = {
    401: 'A sessão do Google expirou. Entre novamente.',
    403: 'O Drive recusou o acesso. Confira a permissão, o espaço livre e se a API está ativada.',
    404: 'Arquivo não encontrado no Drive. Atualize a lista.',
  };
  throw falha(mensagens[status] ?? `O Drive respondeu com erro ${status}. Tente de novo.`, { status });
}

const literal = (texto) => `'${String(texto).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;

async function buscar(filtro) {
  const arquivos = [];
  let pagina = '';
  do {
    const parametros = new URLSearchParams({
      q: `${filtro} and trashed=false`,
      fields: `nextPageToken,files(${CAMPOS})`,
      orderBy: 'modifiedTime desc',
      pageSize: '100',
    });
    if (pagina) parametros.set('pageToken', pagina);
    const dados = await (await pedir(`${API}?${parametros}`)).json();
    arquivos.push(...dados.files);
    pagina = dados.nextPageToken;
  } while (pagina);
  return arquivos;
}

const noDiretorio = (nome, paiId) => `name=${literal(nome)} and ${literal(paiId)} in parents`;

async function acharOuCriarPasta(nome, paiId) {
  const filtro = paiId ? noDiretorio(nome, paiId) : `name=${literal(nome)}`;
  const [achada] = await buscar(`${filtro} and mimeType=${literal(TIPO_PASTA)}`);
  if (achada) return achada.id;
  const resposta = await pedir(`${API}?fields=id`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: nome, mimeType: TIPO_PASTA, ...(paiId && { parents: [paiId] }) }),
  });
  return (await resposta.json()).id;
}

/** Devolve { raizId, materiaisId }, criando as pastas se faltarem. */
export function garantirPasta() {
  pastas ??= (async () => {
    const raizId = await acharOuCriarPasta('Plano de Estudos');
    const materiaisId = await acharOuCriarPasta('materiais', raizId);
    return { raizId, materiaisId };
  })().catch((erro) => {
    pastas = null;
    throw erro;
  });
  return pastas;
}

// Upload retomável: serve para JSON e para arquivos grandes.
async function gravar(blob, metadados, id) {
  const inicio = await pedir(`${UPLOAD}${id ? `/${id}` : ''}?uploadType=resumable&fields=${CAMPOS}`, {
    method: id ? 'PATCH' : 'POST',
    headers: { 'Content-Type': 'application/json; charset=UTF-8' },
    body: JSON.stringify(metadados),
  });
  const destino = inicio.headers.get('Location');
  if (!destino) throw falha('O Drive não iniciou o envio. Tente de novo.');
  return (await pedir(destino, { method: 'PUT', body: blob })).json();
}

/** Conteúdo do JSON na pasta do app, ou null se ainda não existe. */
export async function lerJSON(nome) {
  const { raizId } = await garantirPasta();
  const [arquivo] = await buscar(noDiretorio(nome, raizId));
  if (!arquivo) return null;
  const texto = await (await pedir(`${API}/${arquivo.id}?alt=media`)).text();
  try {
    return JSON.parse(texto);
  } catch {
    throw falha(`O arquivo ${nome} no Drive está corrompido.`);
  }
}

/** Cria ou atualiza um JSON. Em fila, para não criar dois arquivos iguais. */
export function salvarJSON(nome, dados) {
  const blob = new Blob([JSON.stringify(dados)], { type: 'application/json' });
  const tarefa = filaJSON.then(async () => {
    const { raizId } = await garantirPasta();
    const [atual] = await buscar(noDiretorio(nome, raizId));
    const metadados = atual ? {} : { name: nome, parents: [raizId] };
    await gravar(blob, metadados, atual?.id);
  });
  filaJSON = tarefa.catch(() => {});
  return tarefa;
}

const extensao = (nome) => nome.split('.').pop().toLowerCase();

function resumir(arquivo) {
  return {
    id: arquivo.id,
    nome: arquivo.name,
    tipo: extensao(arquivo.name),
    tamanho: Number(arquivo.size ?? 0),
    atualizadoEm: arquivo.modifiedTime,
  };
}

/** PDFs, EPUBs e Markdowns da pasta materiais/. */
export async function listarMateriais() {
  const { materiaisId } = await garantirPasta();
  const arquivos = await buscar(`${literal(materiaisId)} in parents`);
  return arquivos.filter((a) => Object.hasOwn(MIMES, extensao(a.name))).map(resumir);
}

export async function enviarArquivo(blob, nome) {
  const mimeType = MIMES[extensao(nome)];
  if (!mimeType) throw falha('Formato não aceito. Use PDF, EPUB ou Markdown (.md).');
  const { materiaisId } = await garantirPasta();
  return resumir(await gravar(blob, { name: nome, mimeType, parents: [materiaisId] }));
}

export async function baixarArquivo(id) {
  return (await pedir(`${API}/${encodeURIComponent(id)}?alt=media`)).blob();
}
