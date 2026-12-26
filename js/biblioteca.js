// Biblioteca de EPUBs salva no navegador (IndexedDB): metadados + arquivo + posição de leitura
const Biblioteca = {
  _banco: null,

  banco() {
    this._banco ??= new Promise((ok, erro) => {
      if (!window.indexedDB) return erro(new Error('Armazenamento indisponível neste navegador.'));
      const req = indexedDB.open('planoEstudos.leitor', 1);
      req.onupgradeneeded = () => {
        req.result.createObjectStore('livros', { keyPath: 'id' });
        req.result.createObjectStore('arquivos', { keyPath: 'id' });
      };
      req.onsuccess = () => ok(req.result);
      req.onerror = () => erro(req.error);
    });
    return this._banco;
  },

  async transacao(lojas, modo, acao) {
    const db = await this.banco();
    return new Promise((ok, erro) => {
      const tx = db.transaction(lojas, modo);
      const pedido = acao(...lojas.map(l => tx.objectStore(l)));
      tx.oncomplete = () => ok(pedido?.result);
      tx.onerror = tx.onabort = () => erro(tx.error);
    });
  },

  async listar() {
    const todos = await this.transacao(['livros'], 'readonly', l => l.getAll());
    return todos.sort((a, b) => (b.lidoEm || 0) - (a.lidoEm || 0));
  },

  obter(id) { return this.transacao(['livros'], 'readonly', l => l.get(id)); },

  async arquivo(id) {
    const reg = await this.transacao(['arquivos'], 'readonly', a => a.get(id));
    return reg?.blob;
  },

  salvar(meta, blob) {
    return this.transacao(['livros', 'arquivos'], 'readwrite', (livros, arquivos) => {
      arquivos.put({ id: meta.id, blob });
      return livros.put(meta);
    });
  },

  // Lê e grava na mesma transação, para posição e anotações não se sobrescreverem
  atualizar(id, mudancas) {
    return this.transacao(['livros'], 'readwrite', l => {
      const pedido = l.get(id);
      pedido.onsuccess = () => {
        const meta = pedido.result;
        if (meta) l.put({ ...meta, ...(typeof mudancas === 'function' ? mudancas(meta) : mudancas) });
      };
    });
  },

  salvarArquivo(id, blob) { return this.transacao(['arquivos'], 'readwrite', a => a.put({ id, blob })); },

  remover(id) {
    return this.transacao(['livros', 'arquivos'], 'readwrite', (livros, arquivos) => {
      arquivos.delete(id);
      return livros.delete(id);
    });
  }
};
