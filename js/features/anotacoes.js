// Marcadores e notas por posição (PDF, EPUB e Markdown) grifos e notas por trecho.
// A posição vem do leitor (posicaoAtual / irPara / sinalizarPosicoes / compararAncoras); a persistência é do repositório.
// A lista de anotações permite filtrar por tipo e ordenar por data ou pela posição no material.
import { listarAnotacoes, salvarAnotacao } from '../data/repositorio.js';
import { abrirModal, confirmar } from '../ui/modal.js';
import { avisar, estadoVazio } from '../ui/avisos.js';
import { ouvir } from '../core/eventos.js';

const COR_PADRAO = 'amarelo';
const CORES = ['amarelo', 'verde', 'azul', 'rosa', 'roxo'];
const ROTULOS_TIPO = { marcador: 'Marcador', nota: 'Nota', grifo: 'Grifo' };
const FILTROS_TIPO = [['', 'Todos os tipos'], ['grifo', 'Grifos'], ['nota', 'Notas'], ['marcador', 'Marcadores']];
const ORDENS = [['recentes', 'Mais recentes'], ['posicao', 'Posição no material']];

function el(tag, classe, texto) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

function botao(texto, classe, nome, aoClicar) {
  const b = el('button', classe, texto);
  b.type = 'button';
  b.setAttribute('aria-label', nome);
  b.addEventListener('click', aoClicar);
  return b;
}

const relatar = (erro) => {
  console.error(erro);
  avisar(erro?.message || 'Não foi possível concluir. Tente de novo.', 'erro');
};

/** Identifica a posição ignorando textos de exibição; evita marcadores duplicados. */
function chaveDaPosicao(ancora) {
  if (ancora?.formato === 'pdf') return `pdf:${ancora.pagina}`;
  if (ancora?.formato === 'epub') return `epub:${ancora.cfi}`;
  if (ancora?.formato === 'md') return `md:${ancora.bloco}:${ancora.assinatura}`;
  return '';
}

function dataLegivel(iso) {
  return Number.isNaN(Date.parse(iso)) ? '' : new Date(iso).toLocaleDateString('pt-BR');
}

/** Botões das 5 cores. O pointerdown é cancelado para não desfazer a seleção de texto. */
function paleta(atual, aoEscolher) {
  const caixa = el('div', 'grifo-cores');
  for (const cor of CORES) {
    const b = botao('', `grifo-cor grifo--${cor}`, `Grifar em ${cor}`, () => aoEscolher(cor));
    b.title = cor;
    if (atual) b.setAttribute('aria-pressed', String(cor === atual));
    b.addEventListener('pointerdown', (e) => e.preventDefault());
    caixa.append(b);
  }
  return caixa;
}

/** Rótulo + select (mesmo padrão dos campos da biblioteca). */
function campoSelecao(rotulo, pares, valor, aoMudar) {
  const s = el('select');
  s.append(...pares.map(([id, texto]) => new Option(texto, id)));
  s.value = valor;
  s.addEventListener('change', () => aoMudar(s.value));
  const bloco = el('label', 'campo');
  bloco.append(el('span', 'campo__rotulo', rotulo), s);
  return bloco;
}

const chaveDoGrifo = (a) => `${chaveDaPosicao(a)}:${a?.inicio ?? ''}:${a?.tamanho ?? ''}`;

/**
 * Liga os botões do leitor às anotações do material.
 * `leitor` é o objeto devolvido por abrirLeitor; `botoes` = { marcar, nota, lista } (elementos).
 */
export function montarAnotacoes({ material, leitor, botoes }) {
  let itens = [];
  let rodada = 0;
  let redesenhar = null;
  let perdidos = new Set();
  let selecionado = null;
  let filtroTipo = '';
  let ordem = 'recentes';

  async function pintar() {
    // Marcadores e notas de posição aparecem no material; grifos e notas por trecho são pintados abaixo.
    leitor.sinalizarPosicoes?.(itens.filter((a) => a.tipo === 'marcador' || (a.tipo === 'nota' && !a.ancora?.texto)));
    if (!leitor.pintarGrifos) return;
    const grifos = itens.filter((a) => a.tipo === 'grifo' || (a.tipo === 'nota' && a.ancora?.texto));
    perdidos = new Set(await leitor.pintarGrifos(grifos));
  }

  async function recarregar() {
    const minha = ++rodada;
    const lista = await listarAnotacoes(material.id);
    if (minha !== rodada) return;
    itens = lista.slice().sort((a, b) => String(b.atualizadoEm ?? '').localeCompare(String(a.atualizadoEm ?? '')));
    botoes.lista.textContent = itens.length ? `Anotações (${itens.length})` : 'Anotações';
    await pintar();
    if (minha !== rodada) return;
    redesenhar?.();
  }

  async function mudarCor(anotacao, cor) {
    await salvarAnotacao({ ...anotacao, cor });
    await recarregar();
  }

  async function grifar(cor) {
    if (!selecionado) return;
    const { ancora, trecho } = selecionado;
    selecionado = null;
    barra.hidden = true;
    leitor.limparSelecao();
    const chave = chaveDoGrifo(ancora);
    const existente = itens.find((a) => a.tipo === 'grifo' && chaveDoGrifo(a.ancora) === chave);
    if (existente) {
      await mudarCor(existente, cor);
      return;
    }
    await salvarAnotacao({
      materialId: material.id, tipo: 'grifo', cor, ancora, trecho, nota: '',
    });
    await recarregar();
  }

  function anotarTrecho() {
    if (!selecionado) return;
    const { ancora, trecho } = selecionado;
    abrirEditorDeNota({
      titulo: 'Nota sobre o trecho',
      rotuloPosicao: ancora.rotulo,
      aoSalvar: async (nota) => {
        await salvarAnotacao({
          materialId: material.id, tipo: 'nota', cor: COR_PADRAO, ancora, trecho, nota,
        });
        selecionado = null;
        barra.hidden = true;
        leitor.limparSelecao();
        await recarregar();
        avisar('Nota salva.', 'ok');
      },
    });
  }

  const barra = el('div', 'grifo-barra');
  barra.hidden = true;
  barra.setAttribute('role', 'toolbar');
  barra.setAttribute('aria-label', 'Grifar o trecho selecionado');
  const notaDoTrecho = botao('Nota', 'btn', 'Escrever nota sobre o trecho selecionado', anotarTrecho);
  notaDoTrecho.addEventListener('pointerdown', (e) => e.preventDefault());
  barra.append(el('span', '', 'Grifar'), paleta(null, (cor) => grifar(cor).catch(relatar)), notaDoTrecho);
  botoes.marcar.parentElement.querySelector('.grifo-barra')?.remove();
  botoes.marcar.parentElement.append(barra);
  leitor.aoSelecionar?.((selecao) => {
    selecionado = selecao;
    barra.hidden = !selecao;
  });

  function capturar() {
    const posicao = leitor.posicaoAtual?.();
    if (!posicao?.ancora) throw new Error('A posição de leitura ainda não está disponível. Aguarde o material carregar.');
    return posicao;
  }

  async function marcar() {
    const { ancora, trecho } = capturar();
    const chave = chaveDaPosicao(ancora);
    if (chave && itens.some((a) => a.tipo === 'marcador' && chaveDaPosicao(a.ancora) === chave)) {
      avisar('Já existe um marcador nesta posição.', 'info');
      return;
    }
    await salvarAnotacao({
      materialId: material.id, tipo: 'marcador', cor: COR_PADRAO, ancora, trecho, nota: '',
    });
    await recarregar();
    avisar(`Marcador salvo: ${ancora.rotulo}`, 'ok');
  }

  function abrirEditorDeNota({ titulo, rotuloPosicao, inicial = '', aoSalvar }) {
    const texto = el('textarea');
    texto.rows = 6;
    texto.value = inicial;
    const bloco = el('label', 'campo');
    bloco.append(el('span', 'campo__rotulo', 'Nota'), texto);
    const form = el('div', 'campos');
    form.append(el('p', 'campo__ajuda', `Posição: ${rotuloPosicao}`), bloco);
    abrirModal({
      titulo,
      conteudo: form,
      acoes: [{ rotulo: 'Cancelar' }, {
        rotulo: 'Salvar nota',
        classe: 'primario',
        aoClicar: async () => {
          const valor = texto.value.trim();
          if (!valor) throw new Error('Escreva a nota antes de salvar.');
          await aoSalvar(valor);
        },
      }],
    });
    texto.focus();
  }

  function anotar() {
    const { ancora, trecho } = capturar();
    abrirEditorDeNota({
      titulo: 'Nova nota',
      rotuloPosicao: ancora.rotulo,
      aoSalvar: async (nota) => {
        await salvarAnotacao({
          materialId: material.id, tipo: 'nota', cor: COR_PADRAO, ancora, trecho, nota,
        });
        await recarregar();
        avisar('Nota salva.', 'ok');
      },
    });
  }

  function editar(anotacao) {
    abrirEditorDeNota({
      titulo: 'Editar nota',
      rotuloPosicao: anotacao.ancora?.rotulo || 'Posição salva',
      inicial: anotacao.nota,
      aoSalvar: async (nota) => {
        await salvarAnotacao({ ...anotacao, nota });
        await recarregar();
        avisar('Nota atualizada.', 'ok');
      },
    });
  }

  async function remover(anotacao) {
    const rotulo = anotacao.ancora?.rotulo || 'posição salva';
    const nomes = { nota: 'esta nota', marcador: 'este marcador', grifo: 'este grifo' };
    const sim = await confirmar({
      titulo: 'Remover anotação',
      mensagem: `Remover ${nomes[anotacao.tipo] ?? 'esta anotação'} (${rotulo})?`,
      rotulo: 'Remover',
      perigo: true,
    });
    if (!sim) return;
    await salvarAnotacao({ ...anotacao, removido: true });
    await recarregar();
    avisar('Anotação removida.', 'ok');
  }

  function itemDaLista(anotacao, fechar) {
    const rotulo = anotacao.ancora?.rotulo || 'Posição salva';
    const texto = el('div');
    const meta = el('div', 'linha__meta');
    meta.append(el('span', 'selo', ROTULOS_TIPO[anotacao.tipo] ?? anotacao.tipo));
    const data = dataLegivel(anotacao.atualizadoEm);
    if (data) meta.append(el('span', '', data));
    texto.append(el('span', 'linha__titulo', rotulo), meta);
    if (anotacao.trecho) {
      const classe = anotacao.tipo === 'grifo' ? `anotacao__trecho grifo--borda grifo--${anotacao.cor}` : 'anotacao__trecho';
      texto.append(el('p', classe, anotacao.trecho));
    }
    if (anotacao.nota) texto.append(el('p', 'anotacao__nota', anotacao.nota));
    const aviso = el('p', 'anotacao__aviso');
    aviso.setAttribute('role', 'alert');
    aviso.hidden = true;
    if (perdidos.has(anotacao.id)) {
      aviso.textContent = 'Trecho não destacado: não foi localizado com segurança no material.';
      aviso.hidden = false;
    }
    texto.append(aviso);
    if (anotacao.tipo === 'grifo') {
      texto.append(paleta(anotacao.cor, (cor) => mudarCor(anotacao, cor).catch(relatar)));
    }

    const acoes = el('div', 'linha__acoes');
    acoes.append(botao('Ir', 'btn btn--primario', `Ir para: ${rotulo}`, () => {
      aviso.hidden = true;
      leitor.irPara(anotacao.ancora).then((resultado) => {
        if (resultado.ok) {
          fechar();
          return;
        }
        aviso.textContent = resultado.motivo;
        aviso.hidden = false;
      }).catch(relatar);
    }));
    if (anotacao.tipo === 'nota') {
      acoes.append(botao('Editar', 'btn', `Editar nota: ${rotulo}`, () => editar(anotacao)));
    }
    acoes.append(botao('Remover', 'btn btn--perigo', `Remover: ${rotulo}`, () => remover(anotacao).catch(relatar)));

    const item = el('li');
    const linha = el('div', 'linha');
    linha.append(texto, acoes);
    item.append(linha);
    return item;
  }

  function abrirLista() {
    const area = el('div', 'anotacoes');
    const filtros = el('div', 'anotacoes__filtros');
    const resumo = el('p', 'anotacoes__resumo');
    resumo.setAttribute('aria-live', 'polite');
    const resultado = el('div');
    let modal = null;
    const fechar = () => modal?.close?.();
    const maisRecentes = (a, b) => String(b.atualizadoEm ?? '').localeCompare(String(a.atualizadoEm ?? ''));
    const ordenadas = (lista) => {
      if (ordem !== 'posicao' || !leitor.compararAncoras) return lista.slice().sort(maisRecentes);
      return lista.slice().sort((a, b) => leitor.compararAncoras(a.ancora, b.ancora) || maisRecentes(a, b));
    };
    const desenhar = () => {
      filtros.hidden = !itens.length;
      if (!itens.length) {
        resumo.textContent = '';
        estadoVazio(resultado, {
          titulo: 'Nenhuma anotação ainda',
          texto: leitor.pintarGrifos
            ? 'Use “Marcar aqui” ou “Nota aqui”, ou selecione um texto para grifar.'
            : 'Use “Marcar aqui” ou “Nota aqui” para registrar a posição em que você está.',
        });
        return;
      }
      const visiveis = ordenadas(itens.filter((a) => !filtroTipo || a.tipo === filtroTipo));
      resumo.textContent = `${visiveis.length} de ${itens.length} ${itens.length === 1 ? 'anotação' : 'anotações'}`;
      if (!visiveis.length) {
        estadoVazio(resultado, {
          titulo: 'Nenhuma anotação deste tipo',
          texto: 'Escolha outro tipo no filtro para ver as demais anotações.',
        });
        return;
      }
      const lista = el('ul', 'lista');
      lista.append(...visiveis.map((a) => itemDaLista(a, fechar)));
      resultado.replaceChildren(lista);
    };
    filtros.append(campoSelecao('Tipo', FILTROS_TIPO, filtroTipo, (valor) => {
      filtroTipo = valor;
      desenhar();
    }));
    if (leitor.compararAncoras) {
      filtros.append(campoSelecao('Ordem', ORDENS, ordem, (valor) => {
        ordem = valor;
        desenhar();
      }));
    }
    area.append(filtros, resumo, resultado);
    modal = abrirModal({
      titulo: 'Anotações',
      conteudo: area,
      acoes: [{ rotulo: 'Fechar' }],
      aoFechar: () => { redesenhar = null; },
    });
    redesenhar = desenhar;
    desenhar();
  }

  botoes.marcar.addEventListener('click', () => marcar().catch(relatar));
  botoes.nota.addEventListener('click', () => {
    try {
      anotar();
    } catch (erro) {
      relatar(erro);
    }
  });
  botoes.lista.addEventListener('click', abrirLista);
  for (const b of Object.values(botoes)) b.disabled = false;

  // Anotações também mudam por sincronização com o Drive.
  ouvir('dados:alterados', () => { recarregar().catch((erro) => console.error(erro)); });
  recarregar().catch((erro) => console.error(erro));
}
