const Api = {
  config() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch { return {}; }
  },
  salvarConfig(cfg) { localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg)); },

  // text/plain evita o preflight CORS, que o Apps Script não responde
  async chamar(action, extra = {}) {
    const { url, token } = this.config();
    if (!url || !token) throw new Error('Configure a URL e o token da API.');
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ token, action, ...extra })
    });
    if (!res.ok) throw new Error('Erro HTTP ' + res.status);
    const json = await res.json().catch(() => {
      throw new Error('Resposta inválida. Confira a URL e o acesso da implantação.');
    });
    if (!json.ok) throw new Error(json.error);
    return json.data;
  },

  listar() { return this.chamar('listar'); },
  criar(dados) { return this.chamar('criar', { dados }); },
  atualizar(materia, dados) { return this.chamar('atualizar', { materia, dados }); },
  remover(materia) { return this.chamar('remover', { materia }); },

  // Biblioteca EPUB no Google Drive. O Apps Script recebe base64 para evitar multipart/CORS.
  listarEpubs() { return this.chamar('epub_listar'); },
  enviarEpub(nome, mimeType, base64) { return this.chamar('epub_enviar', { nome, mimeType, base64 }); },
  atualizarEpub(fileId, base64) { return this.chamar('epub_atualizar', { fileId, base64 }); },
  baixarEpub(fileId) { return this.chamar('epub_baixar', { fileId }); }
};
