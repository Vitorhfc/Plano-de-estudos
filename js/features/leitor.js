// Leitor de PDF (PDF.js) e Markdown: navegação, sumário, zoom e posição.
import { renderizarMarkdown } from './markdown.js';

const PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/legacy/build/';
const EPUBJS = 'https://esm.sh/epubjs@0.3.93';

function el(tag, classe, texto) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

function botao(texto, nome, aoClicar) {
  const b = el('button', 'btn', texto);
  b.type = 'button';
  b.setAttribute('aria-label', nome);
  b.addEventListener('click', aoClicar);
  return b;
}

const limitar = (v, min, max) => Math.min(max, Math.max(min, v));

/**
 * Monta o leitor em `area`. `aoMudar(posicao, percentual)` é chamado quando a leitura avança.
 * Devolve { zoom(passo), pagina(passo) }.
 */
export async function abrirLeitor(area, { blob, tipo, posicao, aoMudar }) {
  if (tipo === 'md') return abrirMarkdown(area, await blob.text(), posicao, aoMudar);
  if (tipo === 'epub') return abrirEpub(area, blob, posicao, aoMudar);
  if (tipo === 'pdf') return abrirPdf(area, blob, posicao, aoMudar);
  throw new Error('Formato de material não suportado pelo leitor.');
}

function sumario(itens) {
  const caixa = el('details', 'leitor__sumario');
  caixa.append(el('summary', '', 'Sumário'));
  const lista = el('ul');
  for (const { titulo, nivel, ir } of itens) {
    const li = el('li');
    const b = botao(titulo, titulo, () => { caixa.open = false; ir(); });
    b.className = 'btn btn--sutil';
    li.style.paddingInlineStart = `${nivel}rem`;
    li.append(b);
    lista.append(li);
  }
  caixa.append(lista);
  return caixa;
}


async function abrirEpub(area, blob, posicao, aoMudar) {
  let modulo;
  try {
    modulo = await import(EPUBJS);
  } catch (causa) {
    throw new Error('Não foi possível carregar o leitor de EPUB. Verifique sua conexão com a internet.', { cause: causa });
  }
  const criarLivro = modulo.default ?? modulo.ePub ?? modulo;
  let livro;
  try {
    livro = criarLivro(await blob.arrayBuffer());
    await livro.ready;
  } catch (causa) {
    throw new Error('Não foi possível abrir este EPUB. O arquivo pode estar corrompido ou protegido.', { cause: causa });
  }

  const controles = el('div', 'leitor__paginas leitor__epub-controles');
  const anterior = botao('‹', 'Seção anterior', () => exibicao.prev());
  const proxima = botao('›', 'Próxima seção', () => exibicao.next());
  const progresso = el('span', 'leitor__progresso', 'Preparando livro…');
  controles.append(anterior, progresso, proxima);
  const palco = el('div', 'leitor__epub');
  palco.setAttribute('aria-label', 'Conteúdo do livro EPUB');
  area.replaceChildren(controles, palco);

  const exibicao = livro.renderTo(palco, {
    width: '100%', height: 'min(72vh, 900px)', spread: 'none', flow: 'paginated',
  });
  let escala = 100;
  const raiz = getComputedStyle(document.documentElement);
  const tinta = raiz.getPropertyValue('--tinta').trim() || '#202124';
  const superficie = raiz.getPropertyValue('--superficie').trim() || '#ffffff';
  const caneta = raiz.getPropertyValue('--caneta').trim() || '#2457a6';
  exibicao.themes.default({
    body: { color: tinta, 'background-color': superficie, 'font-family': 'Georgia, serif', 'line-height': '1.65' },
    p: { 'line-height': '1.65' },
    a: { color: caneta },
  });
  exibicao.themes.fontSize(`${escala}%`);

  let navegacao = [];
  try {
    const nav = await livro.loaded.navigation;
    const achatar = (itens, nivel = 0) => {
      for (const item of itens ?? []) {
        if (item.href) navegacao.push({ titulo: item.label || item.href, href: item.href, nivel });
        achatar(item.subitems, nivel + 1);
      }
    };
    achatar(nav.toc);
  } catch {
    // Alguns EPUBs não possuem um sumário navegável.
  }

  if (navegacao.length) {
    const caixa = el('details', 'leitor__sumario');
    caixa.append(el('summary', '', 'Sumário do livro'));
    const lista = el('ul');
    navegacao.forEach((item) => {
      const li = el('li');
      li.style.paddingInlineStart = `${item.nivel}rem`;
      const ir = botao(item.titulo, `Abrir ${item.titulo}`, () => {
        caixa.open = false;
        exibicao.display(item.href);
      });
      ir.className = 'btn btn--sutil';
      li.append(ir);
      lista.append(li);
    });
    area.insertBefore(caixa, palco);
    caixa.append(lista);
  }

  exibicao.on('relocated', (local) => {
    const cfi = local?.start?.cfi;
    if (!cfi) return;
    const percentual = Number.isFinite(local.start.percentage) ? local.start.percentage : 0;
    progresso.textContent = `${Math.round(percentual * 100)}%`;
    anterior.disabled = Boolean(local.atStart);
    proxima.disabled = Boolean(local.atEnd);
    aoMudar(cfi, Math.round(percentual * 100));
  });

  try {
    await livro.locations.generate(1000);
  } catch {
    // A posição CFI continua sendo salva mesmo sem percentuais calculados.
  }
  try {
    await exibicao.display(posicao || undefined);
  } catch (causa) {
    throw new Error('O EPUB foi carregado, mas não foi possível posicionar a leitura.', { cause: causa });
  }

  return {
    zoom(passo) {
      escala = limitar(escala + passo * 10, 80, 200);
      exibicao.themes.fontSize(`${escala}%`);
    },
    pagina(passo) { if (passo < 0) exibicao.prev(); else exibicao.next(); },
  };
}

function abrirMarkdown(area, texto, posicao, aoMudar) {
  const artigo = el('article', 'leitor__texto');
  artigo.append(renderizarMarkdown(texto));
  const titulos = [...artigo.querySelectorAll('h1, h2, h3')].map((h) => ({
    titulo: h.textContent,
    nivel: Number(h.tagName[1]) - 1,
    ir: () => { h.tabIndex = -1; h.focus({ preventScroll: true }); h.scrollIntoView(); },
  }));
  area.replaceChildren(...(titulos.length ? [sumario(titulos)] : []), artigo);

  const altura = () => document.documentElement.scrollHeight - innerHeight;
  const fracao = () => (altura() > 0 ? limitar(scrollY / altura(), 0, 1) : 1);
  scrollTo(0, (Number(posicao) || 0) * Math.max(0, altura()));
  const registrar = () => aoMudar(fracao().toFixed(4), Math.round(fracao() * 100));
  registrar();
  addEventListener('scroll', registrar, { passive: true });

  let escala = 100;
  return {
    zoom(passo) {
      const antes = fracao();
      escala = limitar(escala + passo * 10, 80, 200);
      artigo.style.fontSize = `${escala}%`;
      scrollTo(0, antes * Math.max(0, altura()));
    },
    pagina() {},
  };
}

async function abrirPdf(area, blob, posicao, aoMudar) {
  let pdfjs;
  try {
    pdfjs = await import(`${PDFJS}pdf.min.mjs`);
  } catch (causa) {
    throw new Error('Não foi possível carregar o leitor de PDF. Verifique a internet.', { cause: causa });
  }
  pdfjs.GlobalWorkerOptions.workerSrc = `${PDFJS}pdf.worker.min.mjs`;
  let doc;
  try {
    doc = await pdfjs.getDocument({ data: await blob.arrayBuffer(), isEvalSupported: false }).promise;
  } catch (causa) {
    throw new Error(causa?.name === 'PasswordException'
      ? 'Este PDF é protegido por senha e não pode ser aberto aqui.'
      : 'Não foi possível abrir este PDF. O arquivo pode estar corrompido.', { cause: causa });
  }

  let atual = limitar(parseInt(posicao, 10) || 1, 1, doc.numPages);
  let escala = 1;
  let tarefa = null;
  let rodada = 0;

  const numero = el('input');
  Object.assign(numero, { type: 'number', min: 1, max: doc.numPages });
  numero.setAttribute('aria-label', 'Página');
  const anterior = botao('‹', 'Página anterior', () => ir(atual - 1));
  const proxima = botao('›', 'Próxima página', () => ir(atual + 1));
  const barra = el('div', 'leitor__paginas');
  barra.append(anterior, numero, el('span', '', `de ${doc.numPages}`), proxima);
  const aviso = el('p', 'leitor__aviso', 'Esta página não tem texto selecionável (pode ser digitalizada).');
  const folha = el('div', 'leitor__folha');
  const tela = el('canvas');
  tela.setAttribute('aria-hidden', 'true');
  const textoOculto = el('div', 'oculto-visual');
  folha.append(tela);
  area.replaceChildren(barra, aviso, folha, textoOculto);
  aviso.hidden = true;

  async function desenhar() {
    const minha = ++rodada;
    tarefa?.cancel();
    const pagina = await doc.getPage(atual);
    if (minha !== rodada) return;
    const base = pagina.getViewport({ scale: 1 });
    const vista = pagina.getViewport({ scale: (folha.clientWidth / base.width) * escala });
    const densidade = Math.min(devicePixelRatio || 1, 2);
    tela.width = Math.floor(vista.width * densidade);
    tela.height = Math.floor(vista.height * densidade);
    tela.style.width = `${Math.floor(vista.width)}px`;
    tarefa = pagina.render({
      canvasContext: tela.getContext('2d'), viewport: vista, transform: [densidade, 0, 0, densidade, 0, 0],
    });
    try {
      await tarefa.promise;
    } catch (erro) {
      if (erro?.name === 'RenderingCancelledException') return;
      throw erro;
    }
    const { items } = await pagina.getTextContent();
    if (minha !== rodada) return;
    textoOculto.textContent = items.map((i) => i.str).join(' ');
    aviso.hidden = Boolean(textoOculto.textContent.trim());
  }

  function ir(pagina) {
    atual = limitar(Math.trunc(pagina) || atual, 1, doc.numPages);
    numero.value = atual;
    anterior.disabled = atual === 1;
    proxima.disabled = atual === doc.numPages;
    aoMudar(String(atual), Math.round((atual / doc.numPages) * 100));
    return desenhar();
  }

  numero.addEventListener('change', () => ir(Number(numero.value)));

  // Sumário do próprio PDF, quando existe.
  const itens = [];
  const percorrer = (nos, nivel) => {
    for (const no of nos) {
      itens.push({
        titulo: no.title,
        nivel,
        ir: async () => {
          const destino = typeof no.dest === 'string' ? await doc.getDestination(no.dest) : no.dest;
          if (destino) await ir((await doc.getPageIndex(destino[0])) + 1);
        },
      });
      percorrer(no.items ?? [], nivel + 1);
    }
  };
  percorrer((await doc.getOutline()) ?? [], 0);
  if (itens.length) area.prepend(sumario(itens));

  let largura = folha.clientWidth;
  addEventListener('resize', () => {
    if (folha.clientWidth === largura) return;
    largura = folha.clientWidth;
    desenhar();
  });

  await ir(atual);
  return {
    zoom(passo) { escala = limitar(escala + passo * 0.25, 0.5, 3); desenhar(); },
    pagina(passo) { ir(atual + passo); },
  };
}
