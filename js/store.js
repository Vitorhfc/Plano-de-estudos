// Persistência no LocalStorage. A chave do Gemini fica separada e não entra no backup.
const Store = (() => {
  const CHAVE = 'mapa-estudos:v1';
  const CHAVE_API = 'mapa-estudos:gemini-key';

  const vazio = () => ({ mapas: [], config: {}, rascunho: null });

  function carregar() {
    try {
      return { ...vazio(), ...JSON.parse(localStorage.getItem(CHAVE)) };
    } catch {
      return vazio();
    }
  }

  const dados = carregar();

  function salvar() {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(dados));
      return true;
    } catch {
      alert('Não consegui salvar no navegador. Exporte um backup para não perder os dados.');
      return false;
    }
  }

  function lerApiKey() {
    try { return localStorage.getItem(CHAVE_API) || ''; } catch { return ''; }
  }

  function salvarApiKey(valor) {
    try {
      if (valor) localStorage.setItem(CHAVE_API, valor);
      else localStorage.removeItem(CHAVE_API);
    } catch {
      alert('Não consegui salvar a chave neste navegador.');
    }
  }

  function exportar() {
    return { app: 'mapa-estudos', versao: 1, mapas: dados.mapas, config: dados.config };
  }

  // Junta o backup com o que já existe: mapas de mesmo id são substituídos.
  function importar(backup) {
    if (backup?.app !== 'mapa-estudos' || !Array.isArray(backup.mapas)) {
      throw new Error('Este arquivo não é um backup do app.');
    }
    const validos = backup.mapas.map((r) => ({
      ...r,
      mapa: Mapa.normalizar(r.mapa).mapa,
      progresso: r.progresso || {},
    }));
    const porId = new Map(dados.mapas.map((r) => [r.id, r]));
    validos.forEach((r) => porId.set(r.id, r));
    dados.mapas = [...porId.values()];
    dados.config = { ...dados.config, ...backup.config };
    salvar();
    return validos.length;
  }

  return { dados, salvar, lerApiKey, salvarApiKey, exportar, importar };
})();
