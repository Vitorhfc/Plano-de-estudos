// Marcadores e notas por posição no leitor (PDF, EPUB e Markdown).
// A posição vem do leitor (posicaoAtual / irPara); a persistência é do repositório.
import { listarAnotacoes, salvarAnotacao } from '../data/repositorio.js';
import { abrirModal, confirmar } from '../ui/modal.js';
import { avisar, estadoVazio } from '../ui/avisos.js';
import { ouvir } from '../core/eventos.js';
import { CORES_GRIFO } from './leitor.js';

const COR_PADRAO = 'amarelo';
const ROTULOS_TIPO = { marcador: 'Marcador', nota: 'Nota', grifo: 'Grifo' };
const ROTULOS_COR = {
  amarelo: 'Amarelo', verde: 'Verde', azul: 'Azul', rosa: 'Rosa', laranja: 'Laranja',
};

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

/**
 * Liga os botões do leitor às anotações do material.
 * `leitor` é o objeto devolvido por abrirLeitor; `botoes` = { marcar, nota, lista, grifos } (elementos;
 * `grifos` é o contêiner dos botões de cor e só é exibido quando o leitor suporta grifos).
 */
export function montarAnotacoes({ material, leitor, botoes }) {
  let itens = [];
  let falhas = new Map();
  let rodada = 0;
  let redesenhar = null;

  async function recarregar() {
    const minha = ++rodada;
    const lista = await listarAnotacoes(material.id);
    if (minha !== rodada) return;
    itens = lista.slice().sort((a, b) => String(b.atualizadoEm ?? '').localeCompare(String(a.atualizadoEm ?? '')));
    botoes.lista.textContent = itens.length ? `Anotações (${itens.length})` : 'Anotações';
    redesenhar?.();
    if (typeof leitor.aplicarGrifos !== 'function') return;
    // Redesenha os grifos (mais antigos primeiro) e guarda os que não puderam ser recuperados.
    const grifos = itens.filter((a) => a.tipo === 'grifo').reverse();
    const resultado = await leitor.aplicarGrifos(grifos);
    if (minha !== rodada) return;
    falhas = resultado;
    redesenhar?.();
  }

  async function grifar(cor) {
    const selecao = await leitor.selecaoAtual();
    if (!selecao) throw new Error('Selecione um trecho do texto antes de escolher a cor.');
    await salvarAnotacao({
      materialId: material.id, tipo: 'grifo', cor, ancora: selecao.ancora, trecho: selecao.trecho, nota: '',
    });
    leitor.limparSelecao?.();
    await recarregar();
    avisar('Grifo salvo.', 'ok');
  }

  function montarBotoesDeCor() {
    for (const cor of CORES_GRIFO) {
      const b = el('button', 'btn btn--icone');
      b.type = 'button';
      b.setAttribute('aria-label', `Grifar em ${ROTULOS_COR[cor].toLowerCase()}`);
      b.title = `Grifar em ${ROTULOS_COR[cor].toLowerCase()}`;
      b.append(el('span', `grifo-cor grifo-cor--${cor}`));
      // Mantém o texto selecionado ao clicar no botão.
      b.addEventListener('mousedown', (e) => e.preventDefault());
      b.addEventListener('click', () => grifar(cor).catch(relatar));
      botoes.grifos.append(b);
    }
    botoes.grifos.hidden = false;
  }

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
    const sim = await confirmar({
      titulo: 'Remover anotação',
      mensagem: `Remover ${anotacao.tipo === 'nota' ? 'esta nota' : 'este marcador'} (${rotulo})?`,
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
    if (anotacao.tipo === 'grifo') {
      const cor = CORES_GRIFO.includes(anotacao.cor) ? anotacao.cor : COR_PADRAO;
      const amostra = el('span', `grifo-cor grifo-cor--${cor}`);
      amostra.setAttribute('aria-hidden', 'true');
      meta.append(amostra, el('span', 'selo', `Grifo ${ROTULOS_COR[cor].toLowerCase()}`));
    } else {
      meta.append(el('span', 'selo', ROTULOS_TIPO[anotacao.tipo] ?? anotacao.tipo));
    }
    const data = dataLegivel(anotacao.atualizadoEm);
    if (data) meta.append(el('span', '', data));
    texto.append(el('span', 'linha__titulo', rotulo), meta);
    if (anotacao.trecho) texto.append(el('p', 'anotacao__trecho', anotacao.trecho));
    if (anotacao.nota) texto.append(el('p', 'anotacao__nota', anotacao.nota));
    const aviso = el('p', 'anotacao__aviso');
    aviso.setAttribute('role', 'alert');
    const falha = falhas.get(anotacao.id);
    aviso.textContent = falha ? `Posição não recuperada: ${falha}` : '';
    aviso.hidden = !falha;
    texto.append(aviso);

    const acoes = el('div', 'linha__acoes');
    acoes.append(botao('Ir', 'btn btn--primario', `Ir para: ${rotulo}`, () => {
      aviso.hidden = true;
      aviso.textContent = '';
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
    let modal = null;
    const fechar = () => modal?.close?.();
    const desenhar = () => {
      if (!itens.length) {
        estadoVazio(area, {
          titulo: 'Nenhuma anotação ainda',
          texto: 'Use “Marcar aqui” ou “Nota aqui” para registrar a posição em que você está.',
        });
        return;
      }
      const lista = el('ul', 'lista');
      lista.append(...itens.map((a) => itemDaLista(a, fechar)));
      area.replaceChildren(lista);
    };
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
  for (const b of [botoes.marcar, botoes.nota, botoes.lista]) b.disabled = false;
  if (botoes.grifos && typeof leitor.selecaoAtual === 'function') montarBotoesDeCor();

  // Anotações também mudam por sincronização com o Drive.
  ouvir('dados:alterados', () => { recarregar().catch((erro) => console.error(erro)); });
  recarregar().catch((erro) => console.error(erro));
}
