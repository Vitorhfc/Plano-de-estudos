const PREFS_LEITOR = 'planoEstudos.leitor';

const Leitor = {
  livro: null,
  id: null,
  indice: 0,
  token: 0,       // descarta capítulos que terminam de carregar depois de outro pedido
  pendente: null, // { rolagem, fragmento } a aplicar quando o capítulo carregar
  timer: null,
  prefs: { tamanho: 110, tema: 'auto' },

  /* #region Telas */
  iniciar() {
    try { Object.assign(this.prefs, JSON.parse(localStorage.getItem(PREFS_LEITOR))); } catch { /* usa o padrão */ }
    $('selTema').value = this.prefs.tema;
    this.aplicarTema();

    $('btnBiblioteca').onclick = () => this.voltarParaLivros();
    $('btnSumario').onclick = () => this.alternarSumario();
    $('btnAnterior').onclick = () => this.irPara(this.indice - 1);
    $('btnProximo').onclick = () => this.irPara(this.indice + 1);
    $('btnFonteMenos').onclick = () => this.mudarTamanho(-10);
    $('btnFonteMais').onclick = () => this.mudarTamanho(10);
    $('selTema').onchange = e => { this.prefs.tema = e.target.value; this.guardarPrefs(); this.aplicarTema(); this.estilizar(); };
    $('quadro').onload = () => this.aoCarregar();

    // Soltar um arquivo na página não pode fazer o navegador abrir o arquivo no lugar do leitor
    const bloquear = e => {
      e.preventDefault();
      if (e.type === 'drop') this.avisarLeitura('Para adicionar um livro, use a página Livros.');
    };
    document.addEventListener('dragover', bloquear);
    document.addEventListener('drop', bloquear);
    document.addEventListener('keydown', e => this.tecla(e));

    // A posição também é gravada ao sair da página (menu lateral, outra aba, fechar o navegador)
    addEventListener('pagehide', () => this.salvarPosicao());
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') this.salvarPosicao(); });

    this.abrirInicial();
  },

  // Livro indicado na URL (Leitor.html?id=...) ou, sem parâmetro, o último que foi lido
  async abrirInicial() {
    try {
      let id = new URLSearchParams(location.search).get('id');
      if (!id) {
        id = (await Biblioteca.listar())[0]?.id;
        if (id) history.replaceState(null, '', '?id=' + encodeURIComponent(id));
      }
      if (!id) return this.semLivro('Nenhum livro aberto ainda. Escolha um livro na página Livros.');
      this.avisarLeitura('Abrindo...');
      const [meta, blob] = await Promise.all([Biblioteca.obter(id), Biblioteca.arquivo(id)]);
      if (!meta || !blob) return this.semLivro('Esse livro não está mais salvo neste navegador. Abra o arquivo de novo pela página Livros.');
      const livro = await Epub.abrir(await blob.arrayBuffer());
      await this.comecar(livro, id, meta.posicao);
    } catch (e) {
      this.semLivro(e.message);
    }
  },

  semLivro(texto) {
    this.avisarLeitura('');
    $('leitorVazioTexto').textContent = texto;
    $('leitorVazio').hidden = false;
    $('palcoLeitura').hidden = true;
    $('rodapeLeitura').hidden = true;
  },

  async voltarParaLivros() {
    await this.salvarPosicao();
    location.href = 'Livros.html';
  },
  /* #endregion */

  /* #region Leitura */
  async comecar(livro, id, posicao) {
    this.salvarPosicao(); // guarda onde parou no livro anterior, se houver
    this.livro = livro;
    this.id = id;
    this.indice = -1; // ainda sem capítulo aberto neste livro
    $('leitorVazio').hidden = true;
    $('palcoLeitura').hidden = false;
    $('rodapeLeitura').hidden = false;
    $('sumario').hidden = true;
    $('tituloLivro').textContent = livro.titulo;
    document.title = livro.titulo + ' · Plano de Estudos';
    $('listaSumario').replaceChildren(...livro.sumario.map(s => {
      const b = el('button', { type: 'button', className: 'sumario__item', textContent: s.titulo,
        onclick: () => { this.irPara(s.indice, { fragmento: s.fragmento }); if (innerWidth < 720) $('sumario').hidden = true; } });
      b.style.setProperty('--nivel', s.nivel);
      b.dataset.indice = s.indice;
      return el('li', {}, b);
    }));
    $('avisoLeitura').textContent = '';
    await Notas.abrir(livro, id);
    await this.irPara(Math.min(posicao?.indice ?? 0, livro.total - 1), { rolagem: posicao?.rolagem ?? 0 });
    Notas.sincronizar(id);
  },

  avisarLeitura(texto) { $('avisoLeitura').textContent = texto; },

  async irPara(i, { rolagem = 0, fragmento = '', grifo = '' } = {}) {
    if (!this.livro || i < 0 || i >= this.livro.total) return;
    const token = ++this.token;
    if (this.indice >= 0 && i !== this.indice) await this.salvarPosicao();
    try {
      const html = await this.livro.capitulo(i);
      if (token !== this.token) return;
      this.indice = i;
      this.pendente = { rolagem, fragmento, grifo };
      $('quadro').srcdoc = this.montarDocumento(html);
      this.atualizarBarra();
    } catch (e) {
      if (token === this.token) this.avisarLeitura('Não foi possível abrir este capítulo: ' + e.message);
    }
  },

  atualizarBarra() {
    const { total } = this.livro;
    $('tituloCapitulo').textContent = this.livro.tituloDoCapitulo(this.indice);
    $('btnAnterior').disabled = this.indice <= 0;
    $('btnProximo').disabled = this.indice >= total - 1;
    $('progressoLeitura').max = total;
    $('progressoLeitura').value = this.indice + 1;
    $('textoProgresso').textContent = `Capítulo ${this.indice + 1} de ${total}`;
    let marcado = false;
    for (const b of $('listaSumario').querySelectorAll('.sumario__item')) {
      const atual = !marcado && Number(b.dataset.indice) === this.indice;
      if (atual) marcado = true;
      if (atual) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    }
  },

  alternarSumario() {
    $('painelNotas').hidden = true;
    $('sumario').hidden = !$('sumario').hidden;
    $('sumario').querySelector('[aria-current]')?.scrollIntoView({ block: 'center' });
  },

  // Chamado quando o capítulo termina de carregar no quadro
  aoCarregar() {
    const doc = $('quadro').contentDocument;
    if (!doc?.body || !this.livro) return;
    doc.addEventListener('click', e => {
      const a = e.target.closest?.('a');
      if (!a) {
        const m = e.target.closest?.('mark[data-plano]');
        const item = m && doc.getSelection().isCollapsed && Notas.itens.find(x => x.id === m.dataset.id);
        if (item) Notas.editar(item);
        return;
      }
      e.preventDefault();
      if (a.dataset.epubCaminho !== undefined) this.seguirLink(a.dataset.epubCaminho, a.dataset.epubFragmento);
      else if (a.target === '_blank' && a.href) window.open(a.href, '_blank', 'noopener,noreferrer');
    });
    doc.addEventListener('keydown', e => this.tecla(e));
    // Soltar um arquivo sobre o texto não pode fazer o navegador navegar até ele
    doc.addEventListener('dragover', e => e.preventDefault());
    doc.addEventListener('drop', e => {
      e.preventDefault();
      this.avisarLeitura('Para adicionar um livro, use a página Livros.');
    });
    doc.addEventListener('scroll', () => this.agendarSalvar(), { passive: true });

    Notas.ligar(doc);
    const { rolagem = 0, fragmento = '', grifo = '' } = this.pendente || {};
    this.pendente = null;
    const alvo = grifo ? doc.querySelector(`mark[data-id="${CSS.escape(grifo)}"]`) : fragmento && (doc.getElementById(fragmento) || doc.getElementsByName(fragmento)[0]);
    if (alvo) alvo.scrollIntoView({ block: grifo ? 'center' : 'start' });
    else if (rolagem > 0) {
      const raiz = doc.documentElement;
      raiz.scrollTop = rolagem * (raiz.scrollHeight - raiz.clientHeight);
    }
    $('quadro').focus();
  },

  seguirLink(caminho, fragmento) {
    const destino = this.livro.indicePorCaminho(caminho);
    if (destino === undefined) return this.avisarLeitura('Este link aponta para fora do livro.');
    if (destino !== this.indice) return this.irPara(destino, { fragmento });
    const doc = $('quadro').contentDocument;
    (fragmento && (doc.getElementById(fragmento) || doc.getElementsByName(fragmento)[0]))?.scrollIntoView({ behavior: 'smooth' });
  },

  tecla(e) {
    if (e.defaultPrevented || !this.livro || $('dlgNota').open || e.altKey || e.ctrlKey || e.metaKey) return;
    if ($('menu').classList.contains('menu--aberto')) return; // o Esc é do menu aberto
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target?.tagName)) return;
    if (e.key === 'Escape') {
      if (!$('sumario').hidden) $('sumario').hidden = true;
      else this.voltarParaLivros();
    } else if (e.key === 'ArrowRight') this.irPara(this.indice + 1);
    else if (e.key === 'ArrowLeft') this.irPara(this.indice - 1);
  },
  /* #endregion */

  /* #region Posição salva */
  rolagemAtual() {
    const raiz = $('quadro').contentDocument?.documentElement;
    const max = raiz ? raiz.scrollHeight - raiz.clientHeight : 0;
    return max > 0 ? raiz.scrollTop / max : 0;
  },

  agendarSalvar() {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.salvarPosicao(), 500);
  },

  async salvarPosicao() {
    clearTimeout(this.timer);
    if (!this.livro || !this.id || this.indice < 0) return;
    // O estado é lido agora, antes de qualquer espera, para não gravar a posição de outro livro
    const mudancas = { posicao: { indice: this.indice, rolagem: this.rolagemAtual() }, lidoEm: Date.now() };
    try {
      await Biblioteca.atualizar(this.id, mudancas);
    } catch { /* sem biblioteca: só não lembra a posição */ }
  },
  /* #endregion */

  /* #region Aparência */
  guardarPrefs() {
    try { localStorage.setItem(PREFS_LEITOR, JSON.stringify(this.prefs)); } catch { /* ignora */ }
  },

  aplicarTema() {
    if (this.prefs.tema === 'auto') $('leitor').removeAttribute('data-tema');
    else $('leitor').dataset.tema = this.prefs.tema;
  },

  mudarTamanho(passo) {
    this.prefs.tamanho = Math.min(200, Math.max(80, this.prefs.tamanho + passo));
    this.guardarPrefs();
    const fracao = this.rolagemAtual();
    this.estilizar();
    const raiz = $('quadro').contentDocument?.documentElement;
    if (raiz) raiz.scrollTop = fracao * (raiz.scrollHeight - raiz.clientHeight);
  },

  estilizar() {
    const estilo = $('quadro').contentDocument?.getElementById('estilo-leitor');
    if (estilo) estilo.textContent = this.css();
  },

  // O quadro não herda o CSS da página: as cores vêm dos tokens do tema atual do leitor
  css() {
    const cs = getComputedStyle($('leitor'));
    const v = n => cs.getPropertyValue(n).trim();
    return `
      html { font-size: ${this.prefs.tamanho}%; }
      body { margin: 0; background: ${v('--folha')}; color: ${v('--tinta')};
        font: 1rem/1.75 Georgia, 'Iowan Old Style', 'Palatino Linotype', serif; overflow-wrap: break-word; }
      article { max-width: 42rem; margin: 0 auto; padding: 1.75rem 1.25rem 4rem; }
      h1, h2, h3, h4 { font-family: system-ui, -apple-system, 'Segoe UI', sans-serif; line-height: 1.25; }
      h1 { font-size: 1.9rem; margin: 0 0 1.25rem; }
      h2 { font-size: 1.4rem; margin: 2.2rem 0 .75rem; padding-bottom: .35rem; border-bottom: 1px solid ${v('--linha')}; }
      h3 { font-size: 1.15rem; margin: 1.6rem 0 .5rem; }
      p, ul, ol, blockquote, pre, table { margin: 0 0 1.05rem; }
      ul, ol { padding-left: 1.5rem; }
      li { margin-bottom: .3rem; }
      a { color: ${v('--primario')}; text-decoration: underline; text-underline-offset: 2px; }
      strong, b { font-weight: 700; }
      blockquote { padding: .6rem 1rem; border-left: 4px solid ${v('--linha-forte')}; background: ${v('--folha-suave')}; border-radius: 0 .5rem .5rem 0; }
      code, pre { font-family: ui-monospace, Menlo, Consolas, monospace; font-size: .9em; background: ${v('--folha-suave')}; border-radius: .35rem; }
      code { padding: .1rem .35rem; }
      pre { padding: .8rem 1rem; overflow-x: auto; }
      pre code { padding: 0; background: none; }
      table { border-collapse: collapse; display: block; max-width: 100%; overflow-x: auto; }
      th, td { padding: .45rem .7rem; border: 1px solid ${v('--linha-forte')}; text-align: left; }
      th { background: ${v('--folha-suave')}; }
      img, svg { max-width: 100%; height: auto; }
      hr { border: 0; border-top: 1px solid ${v('--linha')}; margin: 2rem 0; }
      mark { background: ${v('--realce')}; color: inherit; }
      mark[data-plano] { cursor: pointer; }
      mark[data-cor='amarelo'] { background: rgb(255 213 0 / .4); }
      mark[data-cor='verde'] { background: rgb(80 200 90 / .35); }
      mark[data-cor='azul'] { background: rgb(70 150 255 / .35); }
      mark[data-cor='rosa'] { background: rgb(255 90 160 / .35); }
      mark[data-nota] { border-bottom: 2px dotted currentColor; }
      :focus-visible { outline: 3px solid ${v('--foco')}; outline-offset: 2px; }
    `;
  },

  montarDocumento(html) {
    return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <style id="estilo-leitor">${this.css()}</style></head><body><article>${html}</article></body></html>`;
  }
  /* #endregion */
};

// Espera todos os scripts da página (notas.js vem depois) antes de abrir o livro
document.addEventListener('DOMContentLoaded', () => Leitor.iniciar());
