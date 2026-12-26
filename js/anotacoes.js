// Modelo das anotações e gravação dentro do EPUB (META-INF/anotacoes.json + <mark> nos capítulos)
const Anot = {
  ARQ: 'META-INF/anotacoes.json',
  CORES: { amarelo: '#ffe45c', verde: '#a8e6a1', azul: '#a9d4ff', rosa: '#ffc1d9' },

  // Une duas listas; em cada id vale a alteração mais recente (exclusões ficam como "apagado")
  mesclar(a = [], b = []) {
    const m = new Map();
    for (const x of [...a, ...b]) if (!m.has(x.id) || m.get(x.id).mod < x.mod) m.set(x.id, x);
    return [...m.values()];
  },
  igual(a = [], b = []) {
    const chave = l => l.map(x => x.id + ':' + x.mod).sort().join();
    return chave(a) === chave(b);
  },
  nos(raiz) {
    const w = raiz.ownerDocument.createTreeWalker(raiz, 4), nos = [];
    while (w.nextNode()) {
      if (!w.currentNode.parentElement.closest('script,style,iframe,object,audio,video,form')) nos.push(w.currentNode);
    }
    return nos;
  },
  // Usa a posição salva; se o texto mudou, procura o trecho mais parecido e mais próximo
  localizar(texto, g) {
    if (texto.slice(g.inicio, g.fim) === g.texto) return g.inicio;
    let melhor = -1, nota = Infinity;
    for (let i = texto.indexOf(g.texto); i >= 0; i = texto.indexOf(g.texto, i + 1)) {
      const n = Math.abs(i - g.inicio) - (texto.slice(0, i).endsWith(g.antes || '') ? 1e9 : 0);
      if (n < nota) { nota = n; melhor = i; }
    }
    return melhor;
  },
  pintar(raiz, g) {
    const nos = this.nos(raiz);
    const ini = this.localizar(nos.map(n => n.data).join(''), g);
    if (ini < 0) return;
    const fim = ini + g.texto.length;
    let pos = 0;
    for (let no of nos) {
      const a = Math.max(ini - pos, 0), b = Math.min(fim - pos, no.length);
      pos += no.length;
      if (a >= b || /^(table|tbody|thead|tr|ul|ol)$/i.test(no.parentNode.localName)) continue;
      if (b < no.length) no.splitText(b);
      if (a > 0) no = no.splitText(a);
      const m = raiz.ownerDocument.createElementNS('http://www.w3.org/1999/xhtml', 'mark');
      m.setAttribute('data-plano', '');
      m.setAttribute('data-id', g.id);
      m.setAttribute('data-cor', g.cor);
      m.setAttribute('style', 'background-color:' + (this.CORES[g.cor] || this.CORES.amarelo));
      if (g.nota) { m.setAttribute('title', g.nota); m.setAttribute('data-nota', ''); }
      no.replaceWith(m);
      m.append(no);
    }
  },
  limpar(raiz) {
    raiz.querySelectorAll('mark[data-plano]').forEach(m => m.replaceWith(...m.childNodes));
    raiz.normalize();
  },
  async ler(buffer) {
    const zip = await Zip.abrir(buffer);
    if (!zip.existe(this.ARQ)) return [];
    try {
      const { itens } = JSON.parse(new TextDecoder().decode(await zip.ler(this.ARQ)));
      return itens.filter(x => x && typeof x.id === 'string' && typeof x.mod === 'number');
    } catch { return []; }
  },
  async gravar(blob, itens = []) {
    const zip = await Zip.abrir(await blob.arrayBuffer());
    const utf8 = new TextEncoder();
    const mudancas = new Map([[this.ARQ, utf8.encode(JSON.stringify({ versao: 1, itens }))]]);
    for (const cap of new Set(itens.filter(x => x.tipo === 'grifo').map(x => x.capitulo))) {
      if (!zip.existe(cap)) continue;
      const doc = new DOMParser().parseFromString(new TextDecoder().decode(await zip.ler(cap)), 'application/xhtml+xml');
      const corpo = doc.getElementsByTagName('body')[0];
      if (!corpo || doc.getElementsByTagName('parsererror').length) continue; // fica só no JSON
      this.limpar(corpo);
      itens.filter(x => x.tipo === 'grifo' && x.capitulo === cap && !x.apagado).forEach(g => this.pintar(corpo, g));
      mudancas.set(cap, utf8.encode(new XMLSerializer().serializeToString(doc)));
    }
    return zip.gravar(mudancas);
  }
};
