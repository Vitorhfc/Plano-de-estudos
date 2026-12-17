// Biblioteca de materiais e tela de leitura (ler.html?material=<id>).
import { aplicarTema, alternarTema } from '../ui/tema.js';
import { montarNavegacao } from '../ui/navegacao.js';
import { abrirConfigFonte, exigirFonte } from '../ui/config-fonte.js';
import { abrirModal, confirmar } from '../ui/modal.js';
import { avisar, carregando, estadoVazio, estadoErro } from '../ui/avisos.js';
import { ouvir } from '../core/eventos.js';
import {
  carregar, salvarMaterial, removerMaterial, obterArquivo, listarArquivos,
} from '../data/repositorio.js';
import { abrirLeitor } from '../features/leitor.js';
import { montarAnotacoes } from '../features/anotacoes.js';

const porId = (id) => document.getElementById(id);
const TIPOS = { pdf: 'pdf', md: 'md', markdown: 'md', epub: 'epub' };
const ROTULOS_TIPO = { pdf: 'PDF', md: 'Markdown', epub: 'EPUB' };
const MIMES = { pdf: 'application/pdf', md: 'text/markdown', epub: 'application/epub+zip' };
const TAMANHO_MAXIMO = 100 * 1024 * 1024;

let materias = [];
let rodada = 0;
let leitorAtual = null;
let tipoAtual = null;
let teclasAtivas = false;

function el(tag, classe, texto) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

const relatar = (erro) => {
  console.error(erro);
  avisar(erro?.message || 'Não foi possível concluir. Tente de novo.', 'erro');
};

/* ---------- Biblioteca ---------- */

function selecao(pares, valor = '') {
  const s = el('select');
  s.append(...pares.map(([id, rotulo]) => new Option(rotulo, id)));
  s.value = valor;
  return s;
}

function campo(rotulo, controle) {
  const bloco = el('label', 'campo');
  bloco.append(el('span', 'campo__rotulo', rotulo), controle);
  return bloco;
}

function importar() {
  if (!materias.length) {
    avisar('Crie uma matéria no Mapa antes de importar materiais.', 'info');
    return;
  }
  const arquivo = el('input');
  arquivo.type = 'file';
  arquivo.accept = '.pdf,.epub,.md,.markdown';
  const materia = selecao(materias.map((m) => [m.id, m.nome]), porId('filtro-materia').value || materias[0].id);
  const modulo = el('select');
  const listarModulos = () => {
    const escolhida = materias.find((m) => m.id === materia.value);
    modulo.replaceChildren(new Option('Matéria inteira', ''),
      ...escolhida.modulos.map((m) => new Option(`${m.ordem}. ${m.titulo}`, m.id)));
  };
  materia.addEventListener('change', listarModulos);
  listarModulos();

  const form = el('div', 'campos');
  form.append(campo('Arquivo (PDF, EPUB ou Markdown)', arquivo), campo('Matéria', materia), campo('Módulo', modulo));
  abrirModal({
    titulo: 'Importar material',
    conteudo: form,
    acoes: [{ rotulo: 'Cancelar' }, {
      rotulo: 'Importar',
      classe: 'primario',
      aoClicar: async () => {
        const [f] = arquivo.files;
        if (!f) throw new Error('Escolha um arquivo.');
        const extensao = f.name.split('.').pop().toLowerCase();
        if (!Object.hasOwn(TIPOS, extensao)) throw new Error('Formato não aceito. Use PDF, EPUB ou Markdown.');
        if (!f.size) throw new Error('O arquivo está vazio.');
        if (f.size > TAMANHO_MAXIMO) throw new Error('O arquivo passa de 100 MB.');
        const tipo = TIPOS[extensao];
        await salvarMaterial({
          materiaId: materia.value, moduloId: modulo.value || null, nome: f.name, tipo,
        }, new Blob([f], { type: MIMES[tipo] }));
        porId('filtro-materia').value = '';
        await listar();
        avisar('Material importado.', 'ok');
      },
    }],
  });
}

async function remover(material) {
  const sim = await confirmar({
    titulo: 'Remover material',
    mensagem: `Remover "${material.nome}" da biblioteca e apagar o arquivo deste aparelho?`
      + `${material.driveId ? ' A cópia no Google Drive não é apagada.' : ''}`,
    rotulo: 'Remover',
    perigo: true,
  });
  if (!sim) return;
  await removerMaterial(material.id);
  avisar('Material removido.', 'ok');
}

function linha(material, locais) {
  const materia = materias.find((m) => m.id === material.materiaId);
  const modulo = materia?.modulos.find((m) => m.id === material.moduloId);
  const local = locais.has(material.id);
  let onde = 'Arquivo indisponível neste aparelho';
  if (local) onde = material.driveId ? 'Neste aparelho e no Drive' : 'Só neste aparelho';
  else if (material.driveId) onde = 'No Google Drive (baixa ao abrir)';

  const texto = el('div');
  const meta = el('div', 'linha__meta');
  meta.append(
    el('span', 'selo', ROTULOS_TIPO[material.tipo]),
    el('span', '', [materia?.nome ?? 'Matéria excluída', modulo?.titulo].filter(Boolean).join(' · ')),
    el('span', local || material.driveId ? '' : 'selo selo--alerta', onde),
    el('span', '', `${Math.round(material.percentual)}% lido`),
  );
  texto.append(el('span', 'linha__titulo', material.nome), meta);

  const acoes = el('div', 'linha__acoes');
  if (local || material.driveId) {
    const abrir = el('a', 'btn btn--primario', material.percentual ? 'Continuar' : 'Abrir');
    abrir.href = `ler.html?${new URLSearchParams({ material: material.id })}`;
    abrir.setAttribute('aria-label', `${abrir.textContent}: ${material.nome}`);
    acoes.append(abrir);
  }
  const apagar = el('button', 'btn btn--perigo', 'Remover');
  apagar.type = 'button';
  apagar.setAttribute('aria-label', `Remover: ${material.nome}`);
  apagar.addEventListener('click', () => remover(material).catch(relatar));
  acoes.append(apagar);

  const item = el('li');
  const bloco = el('div', 'linha');
  bloco.append(texto, acoes);
  item.append(bloco);
  return item;
}

function atualizarFiltroModulos() {
  const materiaId = porId('filtro-materia').value;
  const modulo = porId('filtro-modulo');
  const anterior = modulo.value;
  const selecionada = materias.find((m) => m.id === materiaId);
  modulo.replaceChildren(new Option('Todos os módulos', ''));
  if (selecionada) {
    modulo.append(...selecionada.modulos
      .slice().sort((a, b) => a.ordem - b.ordem)
      .map((m) => new Option(m.titulo, m.id)));
  }
  modulo.value = [...modulo.options].some((o) => o.value === anterior) ? anterior : '';
  modulo.disabled = !selecionada || !selecionada.modulos.length;
}

async function listar() {
  const minha = ++rodada;
  const area = porId('ler-lista');
  try {
    const banco = await carregar();
    const locais = new Set((await listarArquivos()).map((a) => a.id));
    if (minha !== rodada) return;
    materias = [...banco.materias].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
    const filtro = porId('filtro-materia');
    const escolhida = filtro.value;
    filtro.replaceChildren(new Option('Todas as matérias', ''), ...materias.map((m) => new Option(m.nome, m.id)));
    filtro.value = materias.some((m) => m.id === escolhida) ? escolhida : '';
    atualizarFiltroModulos();

    const busca = porId('filtro-busca').value.trim().toLocaleLowerCase('pt-BR');
    const materiaId = filtro.value;
    const moduloId = porId('filtro-modulo').value;
    const tipo = porId('filtro-tipo').value;
    const todos = banco.materiais.slice().sort((a, b) => b.atualizadoEm.localeCompare(a.atualizadoEm));
    const visiveis = todos.filter((m) => {
      if (materiaId && m.materiaId !== materiaId) return false;
      if (moduloId && m.moduloId !== moduloId) return false;
      if (tipo && m.tipo !== tipo) return false;
      if (busca && !m.nome.toLocaleLowerCase('pt-BR').includes(busca)) return false;
      return true;
    });
    porId('ler-resumo').textContent = `${visiveis.length} de ${todos.length} ${todos.length === 1 ? 'material' : 'materiais'}`;
    if (!visiveis.length) {
      estadoVazio(area, {
        titulo: todos.length ? 'Nenhum material encontrado' : 'Biblioteca vazia',
        texto: todos.length ? 'Altere os filtros ou a busca para ver outros materiais.' : 'Use “+ Importar material” para adicionar arquivos PDF, EPUB ou Markdown.',
      });
      return;
    }
    const lista = el('ul', 'lista');
    lista.append(...visiveis.map((m) => linha(m, locais)));
    area.replaceChildren(lista);
  } catch (erro) {
    if (minha !== rodada) return;
    estadoErro(area, { titulo: 'Não foi possível abrir a biblioteca', texto: erro.message });
  }
}

/* ---------- Leitura ---------- */

/** Grava a posição com um pequeno atraso e também ao sair da página. */
function criarGravador(material) {
  let pendente = null;
  let espera;
  let ultima = material.posicao;
  const gravar = () => {
    clearTimeout(espera);
    if (!pendente) return;
    const dados = pendente;
    pendente = null;
    ultima = dados.posicao;
    salvarMaterial({ id: material.id, ...dados }).catch(relatar);
  };
  addEventListener('pagehide', gravar);
  document.addEventListener('visibilitychange', () => { if (document.hidden) gravar(); });
  return (posicao, percentual) => {
    clearTimeout(espera);
    pendente = posicao === ultima ? null : { posicao, percentual };
    espera = setTimeout(gravar, 800);
  };
}

/** Atalhos do leitor aberto. Registrado uma só vez: "Tentar novamente" chama ler() de novo. */
function aoTeclar(e) {
  const leitor = leitorAtual;
  if (!leitor || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input, select, textarea, dialog')) return;
  const paginado = ['pdf', 'epub'].includes(tipoAtual);
  if (e.key === '+' || e.key === '=') leitor.zoom(1);
  else if (e.key === '-') leitor.zoom(-1);
  else if (paginado && ['ArrowRight', 'PageDown'].includes(e.key)) {
    e.preventDefault();
    leitor.pagina(1);
  } else if (paginado && ['ArrowLeft', 'PageUp'].includes(e.key)) {
    e.preventDefault();
    leitor.pagina(-1);
  }
}

async function ler(id) {
  porId('biblioteca').hidden = true;
  porId('leitor').hidden = false;
  const area = porId('leitor-area');
  carregando(area, 'Abrindo material…');
  try {
    const material = (await carregar()).materiais.find((m) => m.id === id);
    if (!material) throw new Error('Material não encontrado. Volte à Biblioteca.');
    porId('leitor-titulo').textContent = material.nome;
    document.title = `${material.nome} · Plano de Estudos`;
    const blob = await obterArquivo(id);
    if (!blob) throw new Error('O arquivo não está neste aparelho. Remova o material e importe de novo.');
    const leitor = await abrirLeitor(area, {
      blob, tipo: material.tipo, posicao: material.posicao, aoMudar: criarGravador(material),
    });

    leitorAtual = leitor;

    montarAnotacoes({
      material,
      leitor,
      botoes: { marcar: porId('leitor-marcar'), nota: porId('leitor-nota'), lista: porId('leitor-anotacoes') },
    });

    porId('leitor-menos').onclick = () => leitor.zoom(-1);
    porId('leitor-mais').onclick = () => leitor.zoom(1);
    tipoAtual = material.tipo;
    if (!teclasAtivas) {
      teclasAtivas = true;
      addEventListener('keydown', aoTeclar);
    }
  } catch (erro) {
    console.error(erro);
    estadoErro(area, { titulo: 'Não foi possível abrir o material', texto: erro.message });
    // Um clique permite o login do Google, caso o arquivo venha do Drive.
    const repetir = el('button', 'btn', 'Tentar novamente');
    repetir.type = 'button';
    repetir.addEventListener('click', () => ler(id));
    area.firstElementChild.append(repetir);
  }
}

/* ---------- Início ---------- */

async function iniciar() {
  aplicarTema();
  montarNavegacao('ler');
  porId('ler-config').addEventListener('click', () => abrirConfigFonte());
  porId('ler-importar').addEventListener('click', importar);
  porId('filtro-materia').addEventListener('change', () => {
    atualizarFiltroModulos();
    listar();
  });
  porId('filtro-modulo').addEventListener('change', listar);
  porId('filtro-tipo').addEventListener('change', listar);
  porId('filtro-busca').addEventListener('input', listar);
  porId('leitor-tema').addEventListener('click', () => {
    try {
      alternarTema();
      aplicarTema();
      leitorAtual?.atualizarTema?.();
    } catch (erro) {
      relatar(erro);
    }
  });

  await exigirFonte();
  const id = new URLSearchParams(location.search).get('material');
  if (id) {
    await ler(id);
    return;
  }
  ouvir('dados:alterados', listar);
  await listar();
}

iniciar().catch((erro) => {
  console.error(erro);
  estadoErro(porId(porId('leitor').hidden ? 'ler-lista' : 'leitor-area'), {
    titulo: 'Algo deu errado ao iniciar',
    texto: `${erro.message || 'Erro desconhecido.'} Recarregue a página.`,
  });
});
