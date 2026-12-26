// Página Livros: biblioteca local (IndexedDB) + Google Drive. A leitura acontece em Leitor.html?id=...
const Livros = {
  arquivosDrive: [],

  iniciar() {
    $('btnEscolherEpub').onclick = () => $('arquivoEpub').click();
    $('btnEnviarDrive').onclick = () => $('arquivoEpubDrive').click();
    $('arquivoEpub').onchange = e => { const [f] = e.target.files; e.target.value = ''; if (f) this.abrirArquivo(f); };
    $('arquivoEpubDrive').onchange = e => { const [f] = e.target.files; e.target.value = ''; if (f) this.enviarParaDrive(f); };
    $('btnSincronizarDrive').onclick = () => this.sincronizarDrive();
    this.ligarConfig();
    this.ligarSoltar();
    this.mostrar();
  },

  // Mesma configuração (URL + token) do plano de estudos, guardada em localStorage
  ligarConfig() {
    const dlg = $('dlgConfig');
    const formulario = $('formConfig');
    $('btnConfig').onclick = () => {
      const { url = '', token = '' } = Api.config();
      formulario.elements.url.value = url;
      formulario.elements.token.value = token;
      dlg.showModal();
    };
    formulario.onsubmit = e => {
      e.preventDefault();
      Api.salvarConfig({ url: formulario.elements.url.value.trim(), token: formulario.elements.token.value.trim() });
      dlg.close();
      this.sincronizarDrive();
    };
    document.querySelectorAll('[data-fechar]').forEach(b => b.onclick = () => b.closest('dialog').close());
  },

  // Arrastar e soltar um .epub em qualquer parte da página
  ligarSoltar() {
    const zona = $('zonaSoltar');
    document.addEventListener('dragover', e => { e.preventDefault(); zona.dataset.ativa = ''; });
    document.addEventListener('dragleave', e => { if (!e.relatedTarget) delete zona.dataset.ativa; });
    document.addEventListener('drop', e => {
      e.preventDefault();
      delete zona.dataset.ativa;
      const f = e.dataTransfer?.files?.[0];
      if (f) this.abrirArquivo(f);
    });
  },

  async mostrar() {
    await this.desenharBiblioteca();
    this.sincronizarDrive({ silencioso: true });
    Notas.retomar(); // envia ao Drive as anotações que ficaram pendentes
  },

  mensagem(texto, tipo = '') {
    $('msgLivros').textContent = texto;
    $('msgLivros').dataset.tipo = tipo;
  },

  statusDrive(texto, tipo = '') {
    const elStatus = $('statusDrive');
    elStatus.textContent = texto;
    elStatus.dataset.tipo = tipo;
  },

  abrir(id) {
    location.href = 'Leitor.html?id=' + encodeURIComponent(id);
  },

  /* #region Lista */
  cartaoLivro(meta) {
    const capitulo = Math.min((meta.posicao?.indice ?? 0) + 1, meta.total || 1);
    const abrir = el('button', { type: 'button', className: 'livro__abrir', onclick: () => this.abrir(meta.id) },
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

  async desenharBiblioteca() {
    let livros = [];
    try { livros = await Biblioteca.listar(); }
    catch (e) { this.mensagem('A biblioteca local não está disponível neste navegador.', 'erro'); }
    const locais = livros.map(l => this.cartaoLivro(l));
    const remotos = (this.arquivosDrive || []).map(r => this.cartaoDrive(r));
    $('listaLivros').replaceChildren(...locais, ...remotos);
    $('vazioLivros').hidden = locais.length + remotos.length > 0;
  },
  /* #endregion */

  /* #region Google Drive */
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

  // Baixa o EPUB do Drive, guarda no navegador (cache) e abre no leitor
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
      this.statusDrive('Livro baixado. Abrindo...', 'sucesso');
      this.abrir(id);
    } catch (e) { this.statusDrive('Erro ao abrir do Drive: ' + e.message, 'erro'); }
  },

  async enviarParaDrive(arquivo) {
    if (!/\.epub$/i.test(arquivo.name) && arquivo.type !== 'application/epub+zip') return this.statusDrive('Escolha um arquivo .epub.', 'erro');
    if (!Api.config().url || !Api.config().token) return this.statusDrive('Configure a API antes de enviar livros.', 'erro');
    try {
      // Valida o arquivo usando o mesmo leitor antes de enviá-lo.
      const livro = await Epub.abrir(await arquivo.arrayBuffer());
      const bytes = new Uint8Array(await arquivo.arrayBuffer());
      this.statusDrive('Enviando ' + arquivo.name + ' para o Google Drive...');
      await Api.enviarEpub(arquivo.name, 'application/epub+zip', Epub.base64(bytes));
      this.statusDrive('“' + livro.titulo + '” enviado ao Google Drive.', 'sucesso');
      await this.sincronizarDrive({ silencioso: true });
    } catch (e) { this.statusDrive('Falha no envio: ' + e.message, 'erro'); }
  },
  /* #endregion */

  /* #region Arquivo local */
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
      // O leitor lê o livro da biblioteca do navegador; sem ela não há como abri-lo em outra página
      try { await Biblioteca.salvar(meta, arquivo); }
      catch { throw new Error('Não foi possível guardar este livro no navegador, então ele não pode ser aberto no leitor.'); }
      this.abrir(id);
    } catch (e) {
      this.mensagem(e.message, 'erro');
    }
  }
  /* #endregion */
};

Livros.iniciar();
