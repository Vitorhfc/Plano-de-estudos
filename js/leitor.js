const PREFS_LEITOR = 'planoEstudos.leitor';

const Leitor = {
  livro: null,
  arquivosDrive: [],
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

    $('btnLeitor').onclick = () => this.abrirTela();
    $('btnLeitorFechar').onclick = () => this.fecharTela();
    $('btnBiblioteca').onclick = () => this.mostrarBiblioteca();
    $('btnEscolherEpub').onclick = () => $('arquivoEpub').click();
    $('btnEnviarDrive').onclick = () => $('arquivoEpubDrive').click();
    $('arquivoEpubDrive').onchange = e => { const [f] = e.target.files; e.target.value = ''; if (f) this.enviarParaDrive(f); };
    $('btnSincronizarDrive').onclick = () => this.sincronizarDrive();
    $('arquivoEpub').onchange = e => { const [f] = e.target.files; e.target.value = ''; if (f) this.abrirArquivo(f); };
    $('btnSumario').onclick = () => this.alternarSumario();
    $('btnAnterior').onclick = () => this.irPara(this.indice - 1);
    $('btnProximo').onclick = () => this.irPara(this.indice + 1);
    $('btnFonteMenos').onclick = () => this.mudarTamanho(-10);
    $('btnFonteMais').onclick = () => this.mudarTamanho(10);
    $('selTema').onchange = e => { this.prefs.tema = e.target.value; this.guardarPrefs(); this.aplicarTema(); this.estilizar(); };
    $('quadro').onload = () => this.aoCarregar();

    // Arrastar e soltar um .epub em qualquer parte do leitor
    const leitor = $('leitor');
    leitor.ondragover = e => { e.preventDefault(); $('zonaSoltar').dataset.ativa = ''; };
    leitor.ondragleave = e => { if (!leitor.contains(e.relatedTarget)) delete $('zonaSoltar').dataset.ativa; };
    leitor.ondrop = e => {
      e.preventDefault();
      delete $('zonaSoltar').dataset.ativa;
      const f = e.dataTransfer?.files?.[0];
      if (f) this.abrirArquivo(f);
    };
    document.addEventListener('keydown', e => this.tecla(e));
  },

  abrirTela() {
    $('leitor').hidden = false;
    this.mostrarBiblioteca();
  },

  fecharTela() {
    this.salvarPosicao(); // lê a posição na hora; a gravação termina em segundo plano
    this.livro = null;
    $('quadro').srcdoc = '';
    $('leitor').hidden = true;
  },

  async mostrarBiblioteca() {
    const gravacao = this.salvarPosicao();
    this.livro = null;
    $('quadro').srcdoc = '';
    $('leitorLeitura').hidden = true;
    $('leitorBiblioteca').hidden = false;
    this.mensagem('');
    await gravacao; // a lista precisa mostrar a posição recém-salva
    await this.desenharBiblioteca();
    this.sincronizarDrive({ silencioso: true });
    Notas.retomar();
  },

  mensagem(texto, tipo = '') {
    $('msgLeitor').textContent = texto;
    $('msgLeitor').dataset.tipo = tipo;
  },
  /* #endregion */

  /* #region Biblioteca */
  cartaoLivro(meta) {
    const capitulo = Math.min((meta.posicao?.indice ?? 0) + 1, meta.total || 1);
    const abrir = el('button', { type: 'button', className: 'livro__abrir', onclick: () => this.abrirDaBiblioteca(meta.id) },
      el('span', { className: 'livro__icone' }, icone('epub')),
      el('span', { className: 'livro__texto' },
        el('strong', { className: 'livro__titulo', textContent: meta.titulo }),
        meta.autor ? el('span', { className: 'livro__autor', textContent: meta.autor }) : '',
        el('span', { className: 'livro__progresso' },
          el('progress', { className: 'progresso', max: meta.total || 1, value: capitulo }),
          el('span', { textContent: `Capítulo ${capitulo} de ${meta.total}` }))));
    const remover = el('button', { type: 'button', className: 'btn-icone perigo', title: 'Remover da biblioteca',
      onclick: async () => {
        if (!confirm(`Remover "${meta.titulo}" da biblioteca?`)) return;
        await Biblioteca.remover(meta.id).catch(() => {});
        this.desenharBiblioteca();
      } }, icone('lixeira'));
    remover.setAttribute('aria-label', 'Remover ' + meta.titulo);
    return el('li', { className: 'livro' }, abrir, remover);
  },

  statusDrive(texto, tipo = '') {
    const elStatus = $('statusDrive');
    elStatus.textContent = texto;
    elStatus.dataset.tipo = tipo;
  },

  async sincronizarDrive({ silencioso = false } = {}) {
    if (!Api.config().url || !Api.config().token) {
      this.statusDrive('Configure a API do Apps Script para conectar o Google Drive.', 'erro');
      return;
    }
    if (!silencioso) this.statusDrive('Buscando EPUBs no Google Drive...');
    try {
      const remotos = await Api.listarEpubs();
      this.arquivosDrive = Array.isArray(remotos) ? remotos : [];
      await this.desenharBiblioteca();
      this.statusDrive(`${this.arquivosDrive.length} EPUB(s) encontrado(s) no Google Drive.`, 'sucesso');
    } catch (e) {
      this.statusDrive('Não foi possível sincronizar o Google Drive: ' + e.message, 'erro');
    }
  },

  async desenharBiblioteca() {
    let livros = [];
    try { livros = await Biblioteca.listar(); }
    catch (e) { this.mensagem('A biblioteca local não está disponível neste navegador.', 'erro'); }
    const locais = livros.map(l => this.cartaoLivro(l));
    const remotos = (this.arquivosDrive || []).map(r => this.cartaoDrive(r));
    $('listaLivros').replaceChildren(...locais, ...remotos);
    $('vazioLivros').hidden = locais.length + remotos.length > 0;
  },

  cartaoDrive(meta) {
    const abrir = el('button', { type: 'button', className: 'livro__abrir', onclick: () => this.abrirDoDrive(meta) },
      el('span', { className: 'livro__icone' }, icone('epub')),
      el('span', { className: 'livro__texto' },
        el('strong', { className: 'livro__titulo', textContent: meta.name || 'Livro sem título' }),
        el('span', { className: 'livro__autor', textContent: 'Google Drive · biblioteca online' }),
        el('span', { className: 'livro__progresso', textContent: meta.modifiedTime ? 'Atualizado em ' + new Date(meta.modifiedTime).toLocaleDateString('pt-BR') : 'Disponível na nuvem' })));
    const etiqueta = el('span', { className: 'livro__nuvem', textContent: 'Drive' });
    return el('li', { className: 'livro livro--drive' }, abrir, etiqueta);
  },

  async abrirDoDrive(meta) {
    try {
      this.statusDrive('Baixando ' + (meta.name || 'EPUB') + '...');
      const resposta = await Api.baixarEpub(meta.id);
      if (!resposta?.base64) throw new Error('O Apps Script não retornou o conteúdo do EPUB.');
      const bin = atob(resposta.base64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const blob = new Blob([bytes], { type: 'application/epub+zip' });
      const livro = await Epub.abrir(await blob.arrayBuffer());
      const id = 'drive:' + meta.id;
      let anterior = null;
      try { anterior = await Biblioteca.obter(id); } catch { /* primeira abertura */ }
      const remotas = await Anot.ler(await blob.arrayBuffer());
      const anotacoes = Anot.mesclar(anterior?.anotacoes, remotas);
      const registro = { id, driveId: meta.id, origem: 'drive', titulo: livro.titulo, autor: livro.autor, total: livro.total,
        adicionadoEm: anterior?.adicionadoEm ?? Date.now(), lidoEm: Date.now(), posicao: anterior?.posicao ?? { indice: 0, rolagem: 0 }, anotacoes, pendente: !Anot.igual(anotacoes, remotas) };
      await Biblioteca.salvar(registro, blob);
      await this.comecar(livro, id, registro.posicao);
      this.statusDrive('Livro aberto e armazenado em cache neste navegador.', 'sucesso');
    } catch (e) { this.statusDrive('Erro ao abrir do Drive: ' + e.message, 'erro'); }
  },

  async enviarParaDrive(arquivo) {
    if (!/\.epub$/i.test(arquivo.name) && arquivo.type !== 'application/epub+zip') return this.statusDrive('Escolha um arquivo .epub.', 'erro');
    if (!Api.config().url || !Api.config().token) return this.statusDrive('Configure a API antes de enviar livros.', 'erro');
    try {
      // Valida o arquivo usando o mesmo leitor antes de enviá-lo.
      const livro = await Epub.abrir(await arquivo.arrayBuffer());
      const bytes = new Uint8Array(await arquivo.arrayBuffer());
      let bin = '';
      const lote = 0x8000;
      for (let i = 0; i < bytes.length; i += lote) bin += String.fromCharCode(...bytes.subarray(i, i + lote));
      this.statusDrive('Enviando ' + arquivo.name + ' para o Google Drive...');
      await Api.enviarEpub(arquivo.name, 'application/epub+zip', btoa(bin));
      this.statusDrive('“' + livro.titulo + '” enviado ao Google Drive.', 'sucesso');
      await this.sincronizarDrive({ silencioso: true });
    } catch (e) { this.statusDrive('Falha no envio: ' + e.message, 'erro'); }
  },

  async abrirDaBiblioteca(id) {
    try {
      this.mensagem('Abrindo...');
      const [meta, blob] = await Promise.all([Biblioteca.obter(id), Biblioteca.arquivo(id)]);
      if (!meta || !blob) throw new Error('Esse livro não está mais salvo. Abra o arquivo de novo.');
      const livro = await Epub.abrir(await blob.arrayBuffer());
      await this.comecar(livro, id, meta.posicao);
    } catch (e) {
      this.mensagem(e.message, 'erro');
    }
  },

  async abrirArquivo(arquivo) {
    if (!/\.epub$/i.test(arquivo.name) && arquivo.type !== 'application/epub+zip') {
      return this.mensagem('Escolha um arquivo .epub.', 'erro');
    }
    try {
      this.mensagem('Abrindo...');
      const livro = await Epub.abrir(await arquivo.arrayBuffer());
      const id = `${arquivo.name}:${arquivo.size}:${arquivo.lastModified}`;
      let anterior = null;
      try { anterior = await Biblioteca.obter(id); } catch { /* sem biblioteca */ }
      const meta = {
        id, titulo: livro.titulo, autor: livro.autor, total: livro.total,
        adicionadoEm: anterior?.adicionadoEm ?? Date.now(), lidoEm: Date.now(),
        posicao: anterior?.posicao ?? { indice: 0, rolagem: 0 },
        anotacoes: Anot.mesclar(anterior?.anotacoes, await Anot.ler(await arquivo.arrayBuffer()))
      };
      let salvo = true;
      try { await Biblioteca.salvar(meta, arquivo); } catch { salvo = false; }
      await this.comecar(livro, id, meta.posicao);
      if (!salvo) this.avisarLeitura('Não foi possível guardar este livro na biblioteca do navegador. Ele não será reaberto depois.');
    } catch (e) {
      this.mensagem(e.message, 'erro');
    }
  },
  /* #endregion */

  /* #region Leitura */
  async comecar(livro, id, posicao) {
    this.salvarPosicao(); // guarda onde parou no livro anterior, se houver
    this.livro = livro;
    this.id = id;
    this.indice = -1; // ainda sem capítulo aberto neste livro
    $('leitorBiblioteca').hidden = true;
    $('leitorLeitura').hidden = false;
    $('sumario').hidden = true;
    $('tituloLivro').textContent = livro.titulo;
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
    // Soltar um .epub sobre o texto também abre o livro, em vez de o navegador navegar até o arquivo
    doc.addEventListener('dragover', e => e.preventDefault());
    doc.addEventListener('drop', e => {
      e.preventDefault();
      const f = e.dataTransfer?.files?.[0];
      if (f) this.abrirArquivo(f);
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
    if ($('leitor').hidden || $('dlgNota').open || e.altKey || e.ctrlKey || e.metaKey) return;
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target?.tagName)) return;
    const lendo = !$('leitorLeitura').hidden;
    if (e.key === 'Escape') {
      if (lendo && !$('sumario').hidden) $('sumario').hidden = true;
      else if (lendo) this.mostrarBiblioteca();
      else this.fecharTela();
    } else if (lendo && e.key === 'ArrowRight') this.irPara(this.indice + 1);
    else if (lendo && e.key === 'ArrowLeft') this.irPara(this.indice - 1);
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

Leitor.iniciar();
