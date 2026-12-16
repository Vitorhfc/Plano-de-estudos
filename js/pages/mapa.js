// Mapa: matérias, módulos, tópicos e progresso.
import { aplicarTema } from '../ui/tema.js';
import { montarNavegacao } from '../ui/navegacao.js';
import { abrirConfigFonte, exigirFonte } from '../ui/config-fonte.js';
import { abrirModal, confirmar } from '../ui/modal.js';
import { avisar, carregando, estadoVazio, estadoErro } from '../ui/avisos.js';
import { ouvir } from '../core/eventos.js';
import { PRIORIDADES, DIFICULDADES, TIPOS_PROVA, STATUS, FORMATOS } from '../core/constantes.js';
import { carregar, fonteAtual, salvarMateria, removerMateria, salvarModulo, lerConfig, salvarConfig } from '../data/repositorio.js';

const ROTULOS_FONTE = { local: 'só este navegador', drive: 'Google Drive', planilha: 'Planilha Google' };

const porId = (id) => document.getElementById(id);
const rotuloDe = (lista, id) => lista.find((item) => item.id === id)?.rotulo ?? id;

const abertas = new Set();
let materias = [];
let rodada = 0;
// Módulo pedido pela URL (atalho "Estudar" da página inicial), usado uma só vez.
let chaveFoco = null;

function el(tag, classe, texto) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

/** Botão com chave estável, para devolver o foco depois de redesenhar a lista. */
function botao(texto, classe, chave, aoClicar, nomeAcessivel) {
  const b = el('button', classe ? `btn btn--${classe}` : 'btn', texto);
  b.type = 'button';
  b.dataset.chave = chave;
  if (nomeAcessivel) b.setAttribute('aria-label', nomeAcessivel);
  b.addEventListener('click', async () => {
    if (b.getAttribute('aria-busy') === 'true') return;
    b.setAttribute('aria-busy', 'true');
    try {
      await aoClicar();
    } catch (erro) {
      console.error(erro);
      avisar(erro?.message || 'Não foi possível concluir. Tente de novo.', 'erro');
    } finally {
      b.removeAttribute('aria-busy');
    }
  });
  return b;
}

/** Lê a matéria de novo antes de alterar, para não gravar por cima de dados recentes. */
async function obterMateria(id) {
  const materia = (await carregar()).materias.find((m) => m.id === id);
  if (!materia) throw new Error('Matéria não encontrada. Atualize a tela.');
  return materia;
}

const renumerar = (modulos) => modulos.map((m, i) => ({ ...m, ordem: i + 1 }));

/* ---------- Formulários ---------- */

function campo(rotulo, controle) {
  const bloco = el('label', 'campo');
  const erro = el('span', 'campo__erro');
  erro.hidden = true;
  bloco.append(el('span', 'campo__rotulo', rotulo), controle, erro);
  return { bloco, controle, erro };
}

function entrada(valor = '') {
  const e = el('input');
  e.type = 'text';
  e.value = valor;
  return e;
}

function selecao(opcoes, valor) {
  const s = el('select');
  s.append(...opcoes.map(({ id, rotulo }) => new Option(rotulo, id)));
  s.value = valor;
  return s;
}

function exigir({ bloco, controle, erro }, mensagem) {
  const valor = controle.value.trim();
  bloco.classList.toggle('campo--erro', !valor);
  controle.setAttribute('aria-invalid', String(!valor));
  erro.textContent = valor ? '' : mensagem;
  erro.hidden = Boolean(valor);
  if (!valor) controle.focus();
  return valor;
}

function abrirFormulario(titulo, campos, aoSalvar) {
  const form = el('form', 'campos');
  form.noValidate = true;
  form.append(...campos.map((c) => c.bloco));
  const modal = abrirModal({
    titulo,
    conteudo: form,
    acoes: [{ rotulo: 'Cancelar' }, { rotulo: 'Salvar', classe: 'primario', aoClicar: aoSalvar }],
  });
  // Enter em um campo de texto salva.
  form.addEventListener('keydown', (evento) => {
    if (evento.key !== 'Enter' || evento.target.tagName !== 'INPUT') return;
    evento.preventDefault();
    modal.elemento.querySelector('.btn--primario').click();
  });
  campos[0].controle.focus();
}

function formMateria(materia) {
  const nome = campo('Nome', entrada(materia?.nome));
  const tipoProva = campo('Objetivo ou tipo de prova', selecao(TIPOS_PROVA, materia?.tipoProva ?? 'enem'));
  const prioridade = campo('Prioridade', selecao(PRIORIDADES, materia?.prioridade ?? 'media'));
  const dificuldade = campo('Dificuldade', selecao(DIFICULDADES, materia?.dificuldade ?? 'base-fraca'));
  const status = campo('Status', selecao(STATUS, materia?.status ?? 'pendente'));

  abrirFormulario(materia ? 'Editar matéria' : 'Nova matéria',
    [nome, tipoProva, prioridade, dificuldade, status],
    async () => {
      if (!exigir(nome, 'Dê um nome à matéria.')) return false;
      const salvo = await salvarMateria({
        id: materia?.id,
        nome: nome.controle.value.trim(),
        tipoProva: tipoProva.controle.value,
        prioridade: prioridade.controle.value,
        dificuldade: dificuldade.controle.value,
        status: status.controle.value,
      });
      if (!materia) {
        abertas.add(salvo.id);
        porId('filtro-status').value = '';
        porId('filtro-prioridade').value = '';
        desenharLista();
      }
      avisar('Matéria salva.', 'ok');
      return true;
    });
}

function formModulo(materiaId, modulo) {
  const titulo = campo('Título', entrada(modulo?.titulo));
  const area = el('textarea');
  area.rows = 8;
  area.value = (modulo?.topicos ?? []).join('\n');
  const topicos = campo('Tópicos (um por linha, na ordem de estudo)', area);

  abrirFormulario(modulo ? 'Editar módulo' : 'Novo módulo', [titulo, topicos], async () => {
    if (!exigir(titulo, 'Dê um título ao módulo.')) return false;
    await salvarModulo(materiaId, {
      id: modulo?.id,
      titulo: titulo.controle.value.trim(),
      topicos: area.value.split('\n').map((t) => t.trim()).filter(Boolean),
    });
    avisar('Módulo salvo.', 'ok');
    return true;
  });
}

/* ---------- Ações ---------- */

async function excluirMateria(materia) {
  const sim = await confirmar({
    titulo: 'Excluir matéria',
    mensagem: `Excluir "${materia.nome}" e seus módulos? Não há como desfazer por esta tela.`,
    rotulo: 'Excluir',
    perigo: true,
  });
  if (!sim) return;
  await removerMateria(materia.id);
  abertas.delete(materia.id);
  avisar('Matéria excluída.', 'ok');
}

async function excluirModulo(materiaId, modulo) {
  const sim = await confirmar({
    titulo: 'Excluir módulo',
    mensagem: `Excluir o módulo "${modulo.titulo}" e seus tópicos?`,
    rotulo: 'Excluir',
    perigo: true,
  });
  if (!sim) return;
  const materia = await obterMateria(materiaId);
  await salvarMateria({
    id: materiaId,
    modulos: renumerar(materia.modulos.filter((m) => m.id !== modulo.id)),
  });
  avisar('Módulo excluído.', 'ok');
}

async function moverModulo(materiaId, moduloId, passo) {
  const { modulos } = await obterMateria(materiaId);
  const de = modulos.findIndex((m) => m.id === moduloId);
  const para = de + passo;
  if (de < 0 || para < 0 || para >= modulos.length) return;
  const nova = [...modulos];
  [nova[de], nova[para]] = [nova[para], nova[de]];
  await salvarMateria({ id: materiaId, modulos: renumerar(nova) });
}

/* ---------- Desenho ---------- */

function progresso(materia) {
  const total = materia.modulos.length;
  const feitos = materia.modulos.filter((m) => m.concluido).length;
  const bloco = el('div', 'mapa__progresso');
  const texto = total
    ? `${feitos} de ${total} módulos concluídos (${Math.round((feitos / total) * 100)}%)`
    : 'Sem módulos';
  if (total) {
    const trilha = el('div', 'trilha');
    trilha.setAttribute('aria-hidden', 'true');
    for (const m of materia.modulos) {
      const seg = el('span', 'trilha__segmento');
      if (m.concluido) seg.classList.add('trilha__segmento--feito');
      else if (m.id === materia.moduloAtualId) seg.classList.add('trilha__segmento--atual');
      trilha.append(seg);
    }
    bloco.append(trilha);
  }
  bloco.append(el('span', 'trilha__texto', texto));
  return bloco;
}

function linhaModulo(materia, modulo, posicao) {
  const atual = !modulo.concluido && modulo.id === materia.moduloAtualId;
  const item = el('li');
  const linha = el('div', 'linha');
  if (atual) linha.classList.add('linha--atual');
  if (modulo.concluido) linha.classList.add('linha--concluida');
  const chave = (acao) => `${modulo.id}:${acao}`;
  const nome = modulo.titulo;

  const texto = el('div');
  texto.append(el('span', 'linha__titulo', `${posicao + 1}. ${nome}`));
  if (modulo.concluido) texto.append(' ', el('span', 'selo selo--ok', 'Concluído'));
  if (atual) texto.append(' ', el('span', 'selo', 'Atual'));
  if (modulo.topicos.length) {
    const topicos = el('ol', 'mapa__topicos');
    topicos.append(...modulo.topicos.map((t) => el('li', '', t)));
    texto.append(topicos);
  }

  const acoes = el('div', 'linha__acoes');
  acoes.append(botao(modulo.concluido ? 'Reabrir' : 'Concluir', '', chave('concluir'),
    () => salvarModulo(materia.id, { id: modulo.id, concluido: !modulo.concluido }),
    `${modulo.concluido ? 'Reabrir' : 'Concluir'} módulo ${nome}`));
  if (!modulo.concluido && !atual) {
    acoes.append(botao('Definir como atual', 'sutil', chave('atual'),
      () => salvarMateria({ id: materia.id, moduloAtualId: modulo.id }),
      `Definir como atual o módulo ${nome}`));
  }
  const subir = botao('↑', 'icone', chave('subir'),
    () => moverModulo(materia.id, modulo.id, -1), `Mover para cima: ${nome}`);
  subir.disabled = posicao === 0;
  const descer = botao('↓', 'icone', chave('descer'),
    () => moverModulo(materia.id, modulo.id, 1), `Mover para baixo: ${nome}`);
  descer.disabled = posicao === materia.modulos.length - 1;
  acoes.append(
    subir,
    descer,
    botao('Editar', 'sutil', chave('editar'), () => formModulo(materia.id, modulo), `Editar módulo ${nome}`),
    botao('Excluir', 'perigo', chave('excluir'),
      () => excluirModulo(materia.id, modulo), `Excluir módulo ${nome}`),
  );

  linha.append(texto, acoes);
  item.append(linha);
  return item;
}

function cartaoMateria(materia) {
  const cartao = el('details', 'mapa__materia');
  cartao.open = abertas.has(materia.id);
  cartao.addEventListener('toggle', () => {
    if (cartao.open) abertas.add(materia.id);
    else abertas.delete(materia.id);
  });

  const resumo = el('summary', 'mapa__resumo');
  resumo.dataset.chave = `${materia.id}:resumo`;
  const meta = el('div', 'linha__meta');
  meta.append(
    el('span', 'selo', rotuloDe(STATUS, materia.status)),
    el('span', '', `Prioridade: ${rotuloDe(PRIORIDADES, materia.prioridade)}`),
    el('span', '', rotuloDe(DIFICULDADES, materia.dificuldade)),
    el('span', '', rotuloDe(TIPOS_PROVA, materia.tipoProva)),
  );
  resumo.append(el('h2', 'mapa__nome', materia.nome), meta, progresso(materia));

  const acoes = el('div', 'mapa__acoes');
  const chave = (acao) => `${materia.id}:${acao}`;
  acoes.append(
    botao('+ Módulo', 'primario', chave('novo'), () => formModulo(materia.id)),
    botao('Editar matéria', '', chave('editar'), () => formMateria(materia)),
    botao('Excluir matéria', 'perigo', chave('excluir'), () => excluirMateria(materia)),
  );
  cartao.append(resumo, acoes);

  if (materia.modulos.length) {
    const lista = el('ul', 'lista');
    lista.append(...materia.modulos.map((m, i) => linhaModulo(materia, m, i)));
    cartao.append(lista);
  }
  return cartao;
}

function devolverFoco(chave) {
  if (!chave) return;
  const [dono, acao] = chave.split(':');
  const buscar = (c) => porId('mapa-lista').querySelector(`[data-chave="${CSS.escape(c)}"]:not(:disabled)`);
  // Botão que sumiu ou ficou desativado: cai no vizinho mais próximo.
  const alternativa = { subir: 'descer', descer: 'subir', atual: 'concluir' }[acao];
  (buscar(chave) ?? (alternativa && buscar(`${dono}:${alternativa}`)))?.focus();
}

function desenharLista() {
  const area = porId('mapa-lista');
  const status = porId('filtro-status').value;
  const prioridade = porId('filtro-prioridade').value;
  const visiveis = materias.filter((m) => (!status || m.status === status)
    && (!prioridade || m.prioridade === prioridade));
  const focado = document.activeElement?.dataset?.chave;

  if (!materias.length) {
    estadoVazio(area, { titulo: 'Nenhuma matéria ainda', texto: 'Use "+ Nova matéria" para começar.' });
  } else if (!visiveis.length) {
    estadoVazio(area, { titulo: 'Nenhuma matéria neste filtro', texto: 'Mude o status ou a prioridade.' });
  } else {
    area.replaceChildren(...visiveis.map(cartaoMateria));
    devolverFoco(focado ?? chaveFoco);
    chaveFoco = null;
  }
}

function atualizarSelo() {
  const selo = porId('mapa-fonte');
  const { fonte, soNestaTela } = fonteAtual();
  selo.hidden = !soNestaTela;
  selo.textContent = soNestaTela ? `Usando ${ROTULOS_FONTE[fonte] ?? fonte} nesta tela.` : '';
}

function mostrarErro(erro) {
  const detalhe = erro.erros?.[0] ? ` ${erro.erros[0]}` : '';
  estadoErro(porId('mapa-lista'), {
    titulo: 'Não foi possível abrir seus dados',
    texto: `${erro.message}${detalhe} Em "Fonte de dados", exporte um backup ou importe outro arquivo.`,
  });
}

async function atualizar() {
  const minha = ++rodada;
  atualizarSelo();
  try {
    const banco = await carregar();
    if (minha !== rodada) return;
    materias = [...banco.materias].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
    desenharLista();
  } catch (erro) {
    if (minha !== rodada) return;
    mostrarErro(erro);
  }
}

async function iniciar() {
  aplicarTema();
  montarNavegacao('mapa');

  const formato = porId('mapa-formato');
  formato.append(...FORMATOS.map((f) => new Option(f.rotulo, f.id)));
  formato.value = lerConfig().formato;
  formato.addEventListener('change', () => {
    try {
      salvarConfig({ formato: formato.value });
    } catch (erro) {
      avisar(erro.message, 'erro');
    }
  });
  porId('filtro-status').append(...STATUS.map((s) => new Option(s.rotulo, s.id)));
  porId('filtro-prioridade').append(...PRIORIDADES.map((p) => new Option(p.rotulo, p.id)));
  porId('filtro-status').addEventListener('change', desenharLista);
  porId('filtro-prioridade').addEventListener('change', desenharLista);
  porId('mapa-config').addEventListener('click', () => abrirConfigFonte());
  porId('mapa-nova').addEventListener('click', () => formMateria());

  const parametros = new URLSearchParams(location.search);
  if (parametros.get('materia')) abertas.add(parametros.get('materia'));
  if (parametros.get('modulo')) chaveFoco = `${parametros.get('modulo')}:concluir`;

  carregando(porId('mapa-lista'));
  await exigirFonte();
  ouvir('dados:alterados', atualizar);
  await atualizar();
}

iniciar().catch((erro) => {
  console.error(erro);
  mostrarErro(erro);
});
