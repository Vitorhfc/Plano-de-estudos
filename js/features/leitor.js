// Leitor de PDF (PDF.js), EPUB (epub.js) e Markdown: navegação, sumário, zoom, posição e âncoras de anotação.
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

const naoRecuperada = (motivo) => ({ ok: false, motivo });
const TRECHO_MUDOU = 'Não foi possível localizar este grifo com segurança: o texto do material parece ter mudado.';
const corDoGrifo = (cor) => getComputedStyle(document.documentElement).getPropertyValue(`--grifo-${cor}`).trim() || '#ffe24a';
const FORMATO_INVALIDO = 'Esta anotação não tem uma posição válida para este formato de material.';

/** Ex.: "1 marcador e 2 notas nesta página"; texto vazio quando não há nenhum. */
function resumoSinais(lista, onde) {
  const partes = [];
  const marcadores = lista.filter((a) => a.tipo === 'marcador').length;
  const notas = lista.filter((a) => a.tipo === 'nota').length;
  if (marcadores) partes.push(`${marcadores} ${marcadores === 1 ? 'marcador' : 'marcadores'}`);
  if (notas) partes.push(`${notas} ${notas === 1 ? 'nota' : 'notas'}`);
  return partes.length ? `${partes.join(' e ')} ${onde}` : '';
}

/** Compara números; valores inválidos (ausentes, NaN) vão para o fim. */
function compararNumeros(x, y) {
  const valido = (v) => Number.isFinite(v);
  if (valido(x) && valido(y)) return x - y;
  return (valido(x) ? 0 : 1) - (valido(y) ? 0 : 1);
}

/** Quantidade de caracteres do início de `raiz` até o ponto (no, deslocamento). */
function distancia(raiz, no, deslocamento) {
  const r = document.createRange();
  r.setStart(raiz, 0);
  r.setEnd(no, deslocamento);
  return r.toString().length;
}

/** Ajusta a seleção para começar e terminar em nós de texto (ex.: parágrafo inteiro selecionado). */
function emTexto(intervalo) {
  const raiz = intervalo.commonAncestorContainer;
  if (raiz.nodeType === 3) return intervalo;
  const andar = raiz.ownerDocument.createTreeWalker(raiz, 4); // 4 = SHOW_TEXT
  const partes = [];
  while (andar.nextNode()) {
    const no = andar.currentNode;
    if (!intervalo.intersectsNode(no)) continue;
    const de = no === intervalo.startContainer ? intervalo.startOffset : 0;
    const ate = no === intervalo.endContainer ? intervalo.endOffset : no.length;
    if (no.textContent.slice(de, ate).trim()) partes.push({ no, de, ate });
  }
  if (!partes.length) return intervalo;
  const ajustado = raiz.ownerDocument.createRange();
  ajustado.setStart(partes[0].no, partes[0].de);
  ajustado.setEnd(partes.at(-1).no, partes.at(-1).ate);
  return ajustado;
}

function limparMarcas(raiz) {
  for (const marca of raiz.querySelectorAll('mark[data-grifo]')) marca.replaceWith(...marca.childNodes);
  raiz.normalize();
}

// Envolve cada pedaço de texto do intervalo em <mark>; o textContent não muda.
function marcarTrecho(raiz, de, ate, cor, id) {
  const andar = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
  const nos = [];
  while (andar.nextNode()) nos.push(andar.currentNode);
  let base = 0;
  for (const no of nos) {
    const inicio = base;
    base += no.length;
    if (base <= de || inicio >= ate || !no.textContent.trim()) continue;
    let parte = no;
    const corte = Math.max(0, de - inicio);
    const fim = Math.min(no.length, ate - inicio);
    if (fim < parte.length) parte.splitText(fim);
    if (corte > 0) parte = parte.splitText(corte);
    const marca = el('mark', `grifo grifo--${cor}`);
    marca.dataset.grifo = id;
    parte.replaceWith(marca);
    marca.append(parte);
  }
}

/**
 * Monta o leitor em `area`. `aoMudar(posicao, percentual)` é chamado quando a leitura avança.
 * Devolve { zoom(passo), pagina(passo), posicaoAtual(), irPara(ancora) }.
 * Devolve também (grifos e notas por trecho):
 * - aoSelecionar(fn): chama fn({ ancora, trecho } | null) quando a seleção de texto muda.
 * - pintarGrifos([{ id, cor, ancora }]) -> Promise<ids que não puderam ser localizados>.
 * - limparSelecao()
 *
 * Sinalização e ordenação das anotações por posição:
 * - sinalizarPosicoes([{ tipo, ancora }]): mostra onde há marcadores e notas de posição
 *   (md: barra lateral no bloco; pdf: aviso na barra de páginas; epub: aviso sobre a página atual).
 * - compararAncoras(a, b) -> número (<0, 0, >0): ordem das duas âncoras dentro do material.
 *
 * atualizarTema() (só EPUB): reaplica cor do texto e do fundo lidas das variáveis CSS atuais; chamar após trocar o tema.
 *
 * Âncoras de anotação (objeto gravado em `anotacao.ancora`, sempre com `formato` e `rotulo`):
 * - md:   { formato, bloco, assinatura, rotulo }  (índice do bloco + início do texto, para conferir)
 * - pdf:  { formato, pagina, paginas, rotulo }
 * - epub: { formato, cfi, href, rotulo }
 * Grifos acrescentam `texto` (trecho exato, para conferir); em md também `inicio` (posição
 * dentro do bloco) e `tamanho`; em pdf `inicio` (posição no texto da página) e `tamanho`;
 * em epub o `cfi` é de intervalo.
 *
 * posicaoAtual() -> { ancora, trecho } | null (ainda sem posição).
 * irPara(ancora) -> Promise<{ ok: true } | { ok: false, motivo }>. Nunca navega para um
 * lugar incerto: se a posição não puder ser confirmada, devolve ok: false com o motivo.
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
  const sinal = el('p', 'leitor__sinal-pagina');
  sinal.setAttribute('role', 'status');
  sinal.hidden = true;
  area.replaceChildren(controles, sinal, palco);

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

  // O EPUB vive em um iframe: trocar o tema da página não o atualiza sozinho.
  function aplicarCores() {
    const css = getComputedStyle(document.documentElement);
    exibicao.themes.override('color', css.getPropertyValue('--tinta').trim() || '#202124');
    exibicao.themes.override('background-color', css.getPropertyValue('--superficie').trim() || '#ffffff');
  }

  let avisarSelecao = null;
  exibicao.hooks.content.register((conteudo) => {
    conteudo.document.addEventListener('selectionchange', () => {
      if (!avisarSelecao) return;
      const selecao = conteudo.window.getSelection();
      const intervalo = selecao?.rangeCount ? emTexto(selecao.getRangeAt(0)) : null;
      const texto = intervalo?.toString() ?? '';
      if (!texto.trim()) { avisarSelecao(null); return; }
      const cfi = conteudo.cfiFromRange(intervalo);
      const href = livro.spine.get(conteudo.sectionIndex)?.href ?? null;
      const pct = Math.round((ultimoLocal?.start?.percentage || 0) * 100);
      const rotulo = ultimoLocal ? rotuloEpub(ultimoLocal) : `Posição no livro · ${pct}%`;
      avisarSelecao({
        ancora: { formato: 'epub', cfi, href, texto, rotulo },
        trecho: texto.replace(/\s+/g, ' ').trim().slice(0, 300),
      });
    });
  });

  /** Confirma que o intervalo gravado ainda contém o mesmo texto. */
  async function confereTexto(ancora) {
    try {
      const secao = livro.spine.get(ancora.cfi);
      if (!secao || (ancora.href && arquivoDe(secao.href) !== arquivoDe(ancora.href))) return false;
      const intervalo = await livro.getRange(ancora.cfi);
      return intervalo?.toString() === ancora.texto;
    } catch {
      return false;
    }
  }

  let pintados = [];
  let fila = Promise.resolve();
  async function pintar(grifos) {
    for (const cfi of pintados) exibicao.annotations.remove(cfi, 'highlight');
    pintados = [];
    const falhas = [];
    for (const { id, cor, ancora } of grifos) {
      if (ancora?.formato !== 'epub' || !ancora.texto || !(await confereTexto(ancora))) {
        falhas.push(id);
        continue;
      }
      exibicao.annotations.highlight(ancora.cfi, {}, undefined, 'grifo-epub', {
        fill: corDoGrifo(cor), 'fill-opacity': '0.4', 'mix-blend-mode': 'normal',
      });
      pintados.push(ancora.cfi);
    }
    return falhas;
  }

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

  let ultimoLocal = null;
  const arquivoDe = (href) => String(href ?? '').split('#')[0];
  const rotuloEpub = (local) => {
    const pct = Math.round((Number.isFinite(local.start.percentage) ? local.start.percentage : 0) * 100);
    const arquivo = arquivoDe(local.start.href);
    let titulo = '';
    for (const item of navegacao) {
      const dele = arquivoDe(item.href);
      if (arquivo && dele && (dele === arquivo || dele.endsWith(`/${arquivo}`) || arquivo.endsWith(`/${dele}`))) {
        titulo = String(item.titulo).trim();
      }
    }
    return `${titulo || 'Posição no livro'} · ${pct}%`;
  };

  // Marcadores e notas de posição: avisa quando a página atual tem algum.
  const ClasseCfi = criarLivro.CFI ?? modulo.EpubCFI ?? null;
  const comparador = ClasseCfi ? new ClasseCfi() : null;
  const compararCfi = (a, b) => {
    try {
      const r = comparador?.compare(a, b);
      return Number.isFinite(r) ? r : null;
    } catch {
      return null;
    }
  };
  let posicoes = [];
  function atualizarSinal() {
    const inicio = ultimoLocal?.start;
    if (!inicio?.cfi) {
      sinal.hidden = true;
      return;
    }
    const doEpub = posicoes.filter((a) => a.ancora?.formato === 'epub' && typeof a.ancora.cfi === 'string');
    let aqui;
    let onde;
    if (compararCfi(inicio.cfi, inicio.cfi) === 0) {
      const fim = ultimoLocal.end?.cfi ?? inicio.cfi;
      aqui = doEpub.filter((a) => {
        const depoisDoInicio = compararCfi(a.ancora.cfi, inicio.cfi);
        const antesDoFim = compararCfi(a.ancora.cfi, fim);
        return depoisDoInicio !== null && antesDoFim !== null && depoisDoInicio >= 0 && antesDoFim <= 0;
      });
      onde = 'nesta página';
    } else {
      // Sem comparação de CFI disponível: cai para a seção (menos precisa).
      const arquivo = arquivoDe(inicio.href);
      aqui = doEpub.filter((a) => arquivo && arquivoDe(a.ancora.href) === arquivo);
      onde = 'nesta seção';
    }
    const texto = resumoSinais(aqui, onde);
    sinal.textContent = texto;
    sinal.hidden = !texto;
  }

  exibicao.on('relocated', (local) => {
    const cfi = local?.start?.cfi;
    if (!cfi) return;
    ultimoLocal = local;
    atualizarSinal();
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
    aoSelecionar(fn) { avisarSelecao = fn; },
    pintarGrifos(grifos) {
      const vez = fila.then(() => pintar(grifos));
      fila = vez.catch(() => {});
      return vez;
    },
    limparSelecao() {
      for (const conteudo of exibicao.getContents()) conteudo.window.getSelection()?.removeAllRanges();
    },
    atualizarTema: aplicarCores,
    sinalizarPosicoes(lista) {
      posicoes = lista;
      atualizarSinal();
    },
    compararAncoras(a, b) {
      const r = compararCfi(a?.cfi, b?.cfi);
      return r ?? compararNumeros(a?.cfi ? 0 : NaN, b?.cfi ? 0 : NaN);
    },
    zoom(passo) {
      escala = limitar(escala + passo * 10, 80, 200);
      exibicao.themes.fontSize(`${escala}%`);
    },
    pagina(passo) { if (passo < 0) exibicao.prev(); else exibicao.next(); },
    posicaoAtual() {
      const cfi = ultimoLocal?.start?.cfi;
      if (!cfi) return null;
      return {
        ancora: { formato: 'epub', cfi, href: ultimoLocal.start.href ?? null, rotulo: rotuloEpub(ultimoLocal) },
        trecho: '',
      };
    },
    async irPara(ancora) {
      const cfi = ancora?.cfi;
      if (ancora?.formato !== 'epub' || typeof cfi !== 'string' || !cfi.startsWith('epubcfi(')) {
        return naoRecuperada(FORMATO_INVALIDO);
      }
      // Confere se a seção do CFI existe neste livro (e é a mesma gravada) antes de navegar.
      let secao = null;
      try {
        secao = livro.spine.get(cfi);
      } catch {
        secao = null;
      }
      if (!secao) return naoRecuperada('Esta posição não existe neste livro. O arquivo pode ter sido trocado.');
      if (ancora.href && secao.href && arquivoDe(secao.href) !== arquivoDe(ancora.href)) {
        return naoRecuperada('Esta posição aponta para outra seção do livro. O arquivo pode ter sido trocado.');
      }
      if (ancora.texto && !(await confereTexto(ancora))) return naoRecuperada(TRECHO_MUDOU);
      try {
        await exibicao.display(cfi);
      } catch {
        return naoRecuperada('Não foi possível abrir esta posição do livro.');
      }
      return { ok: true };
    },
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
  const progresso = el('p', 'leitor__progresso', '0% lido');
  area.replaceChildren(progresso, ...(titulos.length ? [sumario(titulos)] : []), artigo);

  // Blocos de texto usados como âncora de anotações (índice + início do texto, para conferir).
  const textoDe = (b) => b.textContent.replace(/\s+/g, ' ').trim();
  const assinatura = (b) => textoDe(b).slice(0, 80);
  const blocos = [...artigo.querySelectorAll('h1, h2, h3, h4, h5, h6, p, li, pre, blockquote, th, td')]
    .filter((b) => textoDe(b));
  const cabecalhos = [...artigo.querySelectorAll('h1, h2, h3, h4, h5, h6')];
  const tituloDe = (bloco) => {
    let achado = '';
    for (const h of cabecalhos) {
      if (h === bloco || h.compareDocumentPosition(bloco) & Node.DOCUMENT_POSITION_FOLLOWING) achado = textoDe(h);
      else break;
    }
    return achado;
  };

  /** Bloco gravado na âncora; só aceita outro índice se o início do texto for único. */
  const acharBloco = (ancora) => {
    const alvo = blocos[ancora.bloco];
    if (alvo && assinatura(alvo) === ancora.assinatura) return { alvo, iguais: 1 };
    const iguais = blocos.filter((b) => assinatura(b) === ancora.assinatura);
    return { alvo: iguais.length === 1 ? iguais[0] : null, iguais: iguais.length };
  };

  /** Posição do grifo no texto do artigo, ou null se o trecho não conferir. */
  const localizar = (ancora) => {
    if (ancora?.formato !== 'md' || !ancora.texto || !Number.isInteger(ancora.inicio)) return null;
    const { alvo } = acharBloco(ancora);
    if (!alvo) return null;
    const de = distancia(artigo, alvo, 0) + ancora.inicio;
    const ate = de + ancora.texto.length;
    return artigo.textContent.slice(de, ate) === ancora.texto ? { alvo, de, ate } : null;
  };

  const pintarGrifos = async (grifos) => {
    limparMarcas(artigo);
    const falhas = [];
    for (const { id, cor, ancora } of grifos) {
      const lugar = localizar(ancora);
      if (lugar) marcarTrecho(artigo, lugar.de, lugar.ate, cor, id);
      else falhas.push(id);
    }
    return falhas;
  };

  // Marcadores e notas de posição: barra lateral no bloco (só classes; o texto não muda).
  const sinalizarPosicoes = (lista) => {
    for (const b of artigo.querySelectorAll('.leitor__sinal')) {
      b.classList.remove('leitor__sinal', 'leitor__sinal--marcador', 'leitor__sinal--nota');
    }
    for (const { tipo, ancora } of lista) {
      if (ancora?.formato !== 'md' || typeof ancora.assinatura !== 'string') continue;
      const { alvo } = acharBloco(ancora);
      if (alvo) alvo.classList.add('leitor__sinal', `leitor__sinal--${tipo === 'nota' ? 'nota' : 'marcador'}`);
    }
  };

  const indiceDoBloco = (ancora) => {
    if (ancora?.formato !== 'md' || typeof ancora.assinatura !== 'string') return NaN;
    const { alvo } = acharBloco(ancora);
    return alvo ? blocos.indexOf(alvo) : ancora.bloco;
  };

  const selecaoAtual = () => {
    const selecao = getSelection();
    if (!selecao?.rangeCount || selecao.isCollapsed) return null;
    const intervalo = emTexto(selecao.getRangeAt(0));
    if (!artigo.contains(intervalo.startContainer) || !artigo.contains(intervalo.endContainer)) return null;
    const bloco = blocos.filter((b) => b.contains(intervalo.startContainer)).at(-1);
    if (!bloco) return null;
    const texto = intervalo.toString();
    if (!texto.trim()) return null;
    const titulo = tituloDe(bloco);
    return {
      ancora: {
        formato: 'md',
        bloco: blocos.indexOf(bloco),
        assinatura: assinatura(bloco),
        inicio: distancia(artigo, intervalo.startContainer, intervalo.startOffset) - distancia(artigo, bloco, 0),
        tamanho: texto.length,
        texto,
        rotulo: titulo ? titulo.slice(0, 80) : 'Trecho do texto',
      },
      trecho: texto.replace(/\s+/g, ' ').trim().slice(0, 300),
    };
  };

  let avisarSelecao = null;
  const aoMudarSelecao = () => {
    if (!artigo.isConnected) {
      document.removeEventListener('selectionchange', aoMudarSelecao);
      return;
    }
    avisarSelecao?.(selecaoAtual());
  };
  document.addEventListener('selectionchange', aoMudarSelecao);

  const altura = () => document.documentElement.scrollHeight - innerHeight;
  const fracao = () => (altura() > 0 ? limitar(scrollY / altura(), 0, 1) : 1);
  scrollTo(0, (Number(posicao) || 0) * Math.max(0, altura()));
  const registrar = () => {
    if (!artigo.isConnected) {
      removeEventListener('scroll', registrar);
      return;
    }
    const percentual = Math.round(fracao() * 100);
    progresso.textContent = `${percentual}% lido`;
    aoMudar(fracao().toFixed(4), percentual);
  };
  registrar();
  addEventListener('scroll', registrar, { passive: true });

  let escala = 100;
  return {
    aoSelecionar(fn) { avisarSelecao = fn; },
    pintarGrifos,
    sinalizarPosicoes,
    compararAncoras(a, b) {
      return compararNumeros(indiceDoBloco(a), indiceDoBloco(b))
        || compararNumeros(a?.inicio ?? -1, b?.inicio ?? -1);
    },
    limparSelecao() { getSelection()?.removeAllRanges(); },
    zoom(passo) {
      const antes = fracao();
      escala = limitar(escala + passo * 10, 80, 200);
      artigo.style.fontSize = `${escala}%`;
      scrollTo(0, antes * Math.max(0, altura()));
    },
    pagina() {},
    posicaoAtual() {
      if (!blocos.length) return null;
      const visivel = blocos.find((b) => b.getBoundingClientRect().bottom > 4) ?? blocos[blocos.length - 1];
      const titulo = tituloDe(visivel);
      return {
        ancora: {
          formato: 'md',
          bloco: blocos.indexOf(visivel),
          assinatura: assinatura(visivel),
          rotulo: titulo ? titulo.slice(0, 80) : `Posição ${Math.round(fracao() * 100)}%`,
        },
        trecho: textoDe(visivel).slice(0, 160),
      };
    },
    async irPara(ancora) {
      if (ancora?.formato !== 'md' || typeof ancora.assinatura !== 'string' || !ancora.assinatura) {
        return naoRecuperada(FORMATO_INVALIDO);
      }
      const { alvo, iguais } = acharBloco(ancora);
      if (!alvo) {
        return naoRecuperada(iguais
          ? 'Não foi possível localizar esta posição com segurança: o trecho aparece mais de uma vez no texto.'
          : 'Esta posição não foi encontrada: o texto do material parece ter mudado.');
      }
      if (ancora.texto && !localizar(ancora)) return naoRecuperada(TRECHO_MUDOU);
      alvo.scrollIntoView({ block: 'start' });
      alvo.classList.remove('leitor__destaque');
      void alvo.offsetWidth; // reinicia a animação
      alvo.classList.add('leitor__destaque');
      setTimeout(() => alvo.classList.remove('leitor__destaque'), 2600);
      return { ok: true };
    },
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
  const sinal = el('span', 'leitor__sinal-pagina');
  sinal.setAttribute('role', 'status');
  sinal.hidden = true;
  const barra = el('div', 'leitor__paginas');
  barra.append(anterior, numero, el('span', '', `de ${doc.numPages}`), proxima, sinal);
  const avisoDoc = el('p', 'leitor__aviso leitor__aviso--documento',
    'Este PDF parece ser digitalizado (páginas em imagem, sem texto selecionável). O aplicativo não faz OCR, '
    + 'por isso grifos e notas por trecho não estão disponíveis neste arquivo. '
    + 'Marcadores e notas por página continuam funcionando.');
  avisoDoc.setAttribute('role', 'status');
  avisoDoc.hidden = true;
  const aviso = el('p', 'leitor__aviso',
    'Esta página não tem texto selecionável (pode ser digitalizada): não é possível grifar nem anotar trechos nela. '
    + 'Marcadores e notas da página continuam disponíveis.');
  const folha = el('div', 'leitor__folha');
  const tela = el('canvas');
  tela.setAttribute('aria-hidden', 'true');
  const papel = el('div', 'leitor__pagina');
  let camada = el('div', 'leitor__camada');
  papel.append(tela, camada);
  folha.append(papel);
  area.replaceChildren(barra, avisoDoc, aviso, folha);
  aviso.hidden = true;
  let desenhada = 0; // página cuja camada de texto está pronta
  let grifos = [];
  let posicoes = [];
  let digitalizado = false;

  const textos = new Map();
  async function textoDaPagina(n) {
    if (!textos.has(n)) {
      const { items } = await (await doc.getPage(n)).getTextContent();
      textos.set(n, items.map((i) => i.str ?? '').join(''));
    }
    return textos.get(n);
  }

  // Amostra até 12 páginas espalhadas pelo documento; sem texto em nenhuma, o PDF é tratado como digitalizado.
  async function verificarDigitalizacao() {
    const total = doc.numPages;
    const amostra = Math.min(total, 12);
    const paginas = new Set();
    for (let i = 0; i < amostra; i += 1) {
      paginas.add(amostra === 1 ? 1 : 1 + Math.round((i * (total - 1)) / (amostra - 1)));
    }
    for (const n of paginas) {
      if ((await textoDaPagina(n)).trim()) return;
    }
    digitalizado = true;
    avisoDoc.hidden = false;
    aviso.hidden = true;
  }

  async function confereTrecho(ancora) {
    if (ancora?.formato !== 'pdf' || !ancora.texto || !Number.isInteger(ancora.inicio)) return false;
    if (ancora.paginas !== doc.numPages || !(ancora.pagina >= 1 && ancora.pagina <= doc.numPages)) return false;
    const texto = await textoDaPagina(ancora.pagina);
    return texto.slice(ancora.inicio, ancora.inicio + ancora.texto.length) === ancora.texto;
  }

  function pintarPagina() {
    limparMarcas(camada);
    for (const { id, cor, ancora } of grifos) {
      if (ancora.pagina !== desenhada) continue;
      if (camada.textContent.slice(ancora.inicio, ancora.inicio + ancora.texto.length) !== ancora.texto) continue;
      marcarTrecho(camada, ancora.inicio, ancora.inicio + ancora.texto.length, cor, id);
    }
  }

  async function pintarGrifos(lista) {
    const validos = [];
    const falhas = [];
    for (const item of lista) {
      if (await confereTrecho(item.ancora).catch(() => false)) validos.push(item);
      else falhas.push(item.id);
    }
    grifos = validos;
    pintarPagina();
    return falhas;
  }

  function selecaoAtual() {
    const selecao = getSelection();
    if (!desenhada || !selecao?.rangeCount || selecao.isCollapsed) return null;
    const intervalo = emTexto(selecao.getRangeAt(0));
    if (!camada.contains(intervalo.startContainer) || !camada.contains(intervalo.endContainer)) return null;
    const texto = intervalo.toString();
    if (!texto.trim()) return null;
    return {
      ancora: {
        formato: 'pdf',
        pagina: desenhada,
        paginas: doc.numPages,
        inicio: distancia(camada, intervalo.startContainer, intervalo.startOffset),
        tamanho: texto.length,
        texto,
        rotulo: `Página ${desenhada} de ${doc.numPages}`,
      },
      trecho: selecao.toString().replace(/\s+/g, ' ').trim().slice(0, 300),
    };
  }

  let avisarSelecao = null;
  const aoMudarSelecao = () => {
    if (!folha.isConnected) {
      document.removeEventListener('selectionchange', aoMudarSelecao);
      return;
    }
    avisarSelecao?.(selecaoAtual());
  };
  document.addEventListener('selectionchange', aoMudarSelecao);

  async function desenhar() {
    const minha = ++rodada;
    tarefa?.cancel();
    desenhada = 0;
    camada.replaceChildren();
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
    const conteudo = await pagina.getTextContent();
    if (minha !== rodada) return;
    const nova = el('div', 'leitor__camada');
    nova.style.setProperty('--scale-factor', vista.scale);
    camada.replaceWith(nova);
    camada = nova;
    await new pdfjs.TextLayer({ textContentSource: conteudo, container: nova, viewport: vista }).render();
    if (minha !== rodada) return;
    desenhada = pagina.pageNumber;
    aviso.hidden = digitalizado || Boolean(nova.textContent.trim());
    pintarPagina();
  }

  function atualizarSinal() {
    const aqui = posicoes.filter((a) => a.ancora?.formato === 'pdf' && a.ancora.pagina === atual);
    const texto = resumoSinais(aqui, 'nesta página');
    sinal.textContent = texto;
    sinal.hidden = !texto;
  }

  function ir(pagina) {
    atual = limitar(Math.trunc(pagina) || atual, 1, doc.numPages);
    numero.value = atual;
    anterior.disabled = atual === 1;
    proxima.disabled = atual === doc.numPages;
    atualizarSinal();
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
  verificarDigitalizacao().catch((erro) => console.error(erro));
  return {
    aoSelecionar(fn) { avisarSelecao = fn; },
    pintarGrifos,
    sinalizarPosicoes(lista) {
      posicoes = lista;
      atualizarSinal();
    },
    compararAncoras(a, b) {
      return compararNumeros(a?.pagina, b?.pagina) || compararNumeros(a?.inicio ?? -1, b?.inicio ?? -1);
    },
    limparSelecao() { getSelection()?.removeAllRanges(); },
    zoom(passo) { escala = limitar(escala + passo * 0.25, 0.5, 3); desenhar(); },
    pagina(passo) { ir(atual + passo); },
    posicaoAtual() {
      return {
        ancora: { formato: 'pdf', pagina: atual, paginas: doc.numPages, rotulo: `Página ${atual} de ${doc.numPages}` },
        trecho: '',
      };
    },
    async irPara(ancora) {
      const { pagina, paginas } = ancora ?? {};
      if (ancora?.formato !== 'pdf' || !Number.isInteger(pagina)) return naoRecuperada(FORMATO_INVALIDO);
      if (Number.isInteger(paginas) && paginas !== doc.numPages) {
        return naoRecuperada(`Esta anotação foi feita em um PDF de ${paginas} páginas, mas o arquivo atual tem ${doc.numPages}.`);
      }
      if (pagina < 1 || pagina > doc.numPages) {
        return naoRecuperada(`A página ${pagina} não existe neste PDF (${doc.numPages} páginas).`);
      }
      if (ancora.texto && !(await confereTrecho(ancora).catch(() => false))) return naoRecuperada(TRECHO_MUDOU);
      try {
        await ir(pagina);
      } catch {
        return naoRecuperada('Não foi possível abrir esta página do PDF.');
      }
      return { ok: true };
    },
  };
}
