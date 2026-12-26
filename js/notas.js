// Grifos, marcadores e notas na tela de leitura + sincronização com o Drive
const Notas = {
  itens: [], selecao: null, editando: null, fila: Promise.resolve(), timers: new Map(),

  iniciar() {
    if ($('btnMarcar')) this.ligarTela(); // esses botões só existem em Leitor.html
    addEventListener('online', () => this.retomar());
  },

  ligarTela() {
    $('btnMarcar').onclick = () => this.marcar();
    $('btnNotas').onclick = () => { $('sumario').hidden = true; $('painelNotas').hidden = !$('painelNotas').hidden; };
    for (const b of $('barraGrifo').querySelectorAll('button')) {
      b.onpointerdown = e => e.preventDefault(); // não desfaz a seleção do texto
      b.onclick = () => this.grifar(b.dataset.cor || 'amarelo', !b.dataset.cor);
    }
    $('btnNovaNota').onclick = () => this.editar({ ...this.marcadorAqui(), novo: true });
    $('btnSalvarNota').onclick = () => this.fecharNota(false);
    $('btnExcluirNota').onclick = () => this.fecharNota(true);
    $('btnCancelarNota').onclick = () => $('dlgNota').close();
    $('btnBaixarEpub').onclick = () => this.baixar().catch(e => this.status(e.message));
    $('btnSalvarDrive').onclick = () => this.enviar().catch(e => this.status('Falha no envio: ' + e.message));
  },

  status(t) { $('statusNotas').textContent = t; },
  bytes: b64 => Uint8Array.from(atob(b64), c => c.charCodeAt(0)),

  async abrir(livro, id) {
    let meta;
    try { meta = await Biblioteca.obter(id); } catch { /* sem biblioteca */ }
    this.itens = meta?.anotacoes || [];
    $('painelNotas').hidden = $('barraGrifo').hidden = true;
    $('btnSalvarDrive').hidden = !!meta?.driveId;
    this.status(meta?.driveId ? '' : 'Salvo só neste navegador. Use "Salvar no Drive" para sincronizar.');
    this.listar();
  },

  novo(dados) {
    return { id: crypto.randomUUID(), capitulo: Leitor.livro.caminho(Leitor.indice), nota: '', cor: 'amarelo', mod: Date.now(), ...dados };
  },
  marcadorAqui() {
    const doc = $('quadro').contentDocument;
    const alvo = [...doc.querySelectorAll('article :is(p,li,h1,h2,h3)')].find(n => n.getBoundingClientRect().bottom > 0);
    return this.novo({ tipo: 'marcador', rolagem: Leitor.rolagemAtual(), texto: (alvo?.textContent || '').trim().slice(0, 100) });
  },
  marcar() {
    const aqui = this.marcadorAqui();
    const ja = this.itens.find(x => !x.apagado && x.tipo === 'marcador' && x.capitulo === aqui.capitulo && Math.abs(x.rolagem - aqui.rolagem) < .02);
    this.mudar(ja ? { ...ja, apagado: true } : aqui);
    Leitor.avisarLeitura(ja ? 'Marcador removido.' : 'Página marcada.');
    setTimeout(() => Leitor.avisarLeitura(''), 2000);
  },

  // Chamado a cada capítulo carregado
  ligar(doc) {
    this.selecao = null;
    $('barraGrifo').hidden = true;
    this.pintar();
    let t;
    doc.addEventListener('selectionchange', () => {
      clearTimeout(t);
      t = setTimeout(() => this.lerSelecao(doc), 250);
    });
  },
  lerSelecao(doc) {
    const s = doc.getSelection(), raiz = doc.querySelector('article');
    this.selecao = null;
    if (raiz && s.rangeCount && !s.isCollapsed) {
      const r = s.getRangeAt(0);
      let texto = '', inicio = -1, trecho = '';
      for (const no of Anot.nos(raiz)) {
        if (r.intersectsNode(no)) {
          const a = no === r.startContainer ? r.startOffset : 0;
          const b = no === r.endContainer ? r.endOffset : no.length;
          if (b > a) { if (inicio < 0) inicio = texto.length + a; trecho += no.data.slice(a, b); }
        }
        texto += no.data;
      }
      if (trecho.trim()) this.selecao = { inicio, fim: inicio + trecho.length, texto: trecho, antes: texto.slice(Math.max(0, inicio - 30), inicio) };
    }
    $('barraGrifo').hidden = !this.selecao;
  },
  grifar(cor, comNota) {
    if (!this.selecao) return;
    const g = this.novo({ tipo: 'grifo', cor, ...this.selecao });
    $('quadro').contentDocument.getSelection().removeAllRanges();
    this.selecao = null;
    $('barraGrifo').hidden = true;
    this.mudar(g);
    if (comNota) this.editar(g);
  },

  editar(item) {
    this.editando = item;
    $('textoNota').value = item.nota;
    $('corNota').value = item.cor;
    $('corNota').parentElement.hidden = item.tipo !== 'grifo';
    $('trechoNota').textContent = item.texto;
    $('btnExcluirNota').hidden = !!item.novo;
    $('dlgNota').showModal();
  },
  fecharNota(excluir) {
    const { novo, ...item } = this.editando;
    $('dlgNota').close();
    this.mudar({ ...item, nota: $('textoNota').value.trim(), cor: $('corNota').value, apagado: excluir, mod: Date.now() });
  },

  async mudar(item) {
    const id = Leitor.id;
    item = { ...item, mod: Date.now() };
    this.itens = Anot.mesclar(this.itens.filter(x => x.id !== item.id), [item]);
    this.pintar();
    this.listar();
    try {
      await Biblioteca.atualizar(id, m => ({ anotacoes: Anot.mesclar((m.anotacoes || []).filter(x => x.id !== item.id), [item]), pendente: true }));
      this.agendar(id);
    } catch { this.status('Não foi possível salvar neste navegador.'); }
  },
  pintar() {
    const raiz = $('quadro').contentDocument?.querySelector('article');
    if (!raiz || !Leitor.livro) return;
    Anot.limpar(raiz);
    const cap = Leitor.livro.caminho(Leitor.indice);
    this.itens.filter(x => x.tipo === 'grifo' && !x.apagado && x.capitulo === cap).forEach(g => Anot.pintar(raiz, g));
  },
  listar() {
    const vivos = this.itens.filter(x => !x.apagado);
    const indice = x => Leitor.livro?.indicePorCaminho(x.capitulo) ?? 0;
    vivos.sort((a, b) => indice(a) - indice(b) || (a.inicio ?? 0) - (b.inicio ?? 0));
    $('listaNotas').replaceChildren(...vivos.map(x => el('li', { className: 'anotacao' },
      el('button', { type: 'button', className: 'sumario__item', onclick: () => {
        Leitor.irPara(indice(x), x.tipo === 'grifo' ? { grifo: x.id } : { rolagem: x.rolagem });
        if (innerWidth < 720) $('painelNotas').hidden = true;
      } },
        el('small', { textContent: `${x.tipo === 'grifo' ? 'Grifo' : 'Marcador'} · ${Leitor.livro.tituloDoCapitulo(indice(x))}` }),
        el('span', { textContent: x.texto }),
        x.nota ? el('em', { textContent: x.nota }) : ''),
      el('button', { type: 'button', className: 'pequeno', textContent: 'Editar', onclick: () => this.editar(x) }))));
  },

  agendar(id) {
    clearTimeout(this.timers.get(id));
    this.timers.set(id, setTimeout(() => this.sincronizar(id), 4000));
  },
  // Baixa a versão do Drive, mescla, grava no EPUB e devolve ao mesmo arquivo
  sincronizar(id) {
    return this.fila = this.fila.then(async () => {
      const meta = await Biblioteca.obter(id);
      if (!meta?.driveId) return;
      const atual = () => typeof Leitor !== 'undefined' && Leitor.id === id && Leitor.livro; // em Livros.html não há leitor aberto
      if (atual()) this.status('Sincronizando com o Drive...');
      try {
        const r = await Api.baixarEpub(meta.driveId);
        let blob = new Blob([this.bytes(r.base64)], { type: 'application/epub+zip' });
        const remotos = await Anot.ler(await blob.arrayBuffer());
        const itens = Anot.mesclar((await Biblioteca.obter(id)).anotacoes, remotos);
        if (!Anot.igual(itens, remotos)) {
          blob = await Anot.gravar(blob, itens);
          await Api.atualizarEpub(meta.driveId, Epub.base64(new Uint8Array(await blob.arrayBuffer())));
        }
        await Biblioteca.salvarArquivo(id, blob);
        await Biblioteca.atualizar(id, m => {
          const todos = Anot.mesclar(m.anotacoes, itens);
          return { anotacoes: todos, pendente: !Anot.igual(todos, itens) };
        });
        if (atual()) {
          const mudou = !Anot.igual(this.itens, itens);
          this.itens = Anot.mesclar(this.itens, itens);
          if (mudou) { this.pintar(); this.listar(); }
          this.status('Sincronizado com o Drive.');
        }
      } catch (e) {
        if (atual()) this.status('Salvo neste navegador; falta sincronizar: ' + e.message);
      }
    }).catch(() => {});
  },
  async retomar() {
    try { (await Biblioteca.listar()).filter(m => m.pendente && m.driveId).forEach(m => this.sincronizar(m.id)); } catch { /* sem biblioteca */ }
  },

  async comAnotacoes() {
    const blob = await Biblioteca.arquivo(Leitor.id);
    if (!blob) throw new Error('O arquivo não está salvo neste navegador.');
    return Anot.gravar(blob, this.itens);
  },
  nomeArquivo: () => Leitor.livro.titulo.replace(/[\\/:*?"<>|]+/g, ' ').trim() + '.epub',
  async baixar() {
    const url = URL.createObjectURL(await this.comAnotacoes());
    el('a', { href: url, download: this.nomeArquivo() }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },
  async enviar() {
    const antigo = Leitor.id, nome = this.nomeArquivo(), enviados = this.itens;
    const blob = await this.comAnotacoes();
    const meta = await Biblioteca.obter(antigo);
    this.status('Enviando para o Drive...');
    const r = await Api.enviarEpub(nome, 'application/epub+zip', Epub.base64(new Uint8Array(await blob.arrayBuffer())));
    let driveId = r?.id || r?.fileId;
    if (!driveId) {
      const lista = (await Api.listarEpubs()).filter(a => a.name === nome);
      driveId = lista.sort((a, b) => new Date(b.modifiedTime) - new Date(a.modifiedTime))[0]?.id;
    }
    if (!driveId) throw new Error('O Drive não informou o arquivo criado. Sincronize a biblioteca.');
    const id = 'drive:' + driveId;
    await Biblioteca.salvar({ ...meta, id, driveId, origem: 'drive', anotacoes: this.itens, pendente: !Anot.igual(enviados, this.itens) }, blob);
    await Biblioteca.remover(antigo);
    if (Leitor.id === antigo) Leitor.id = id;
    $('btnSalvarDrive').hidden = true;
    this.status('Salvo no Drive.');
    this.agendar(id);
  }
};
Notas.iniciar();
