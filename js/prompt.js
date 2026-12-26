// Repositório de prompts: arquivos JSON são os padrões; localStorage guarda substituições locais.
const PROMPTS_STORAGE_KEY = 'planoEstudos.prompts.v1';
const PROMPTS_MANIFEST_URL = 'prompts/manifest.json';
let _promptsBasePromise;
let _promptsCache;

function lerOverridesPrompts() {
  try { return JSON.parse(localStorage.getItem(PROMPTS_STORAGE_KEY) || '{}'); }
  catch { return {}; }
}

async function carregarPromptsBase() {
  if (_promptsCache) return _promptsCache;
  if (!_promptsBasePromise) {
    _promptsBasePromise = (async () => {
      const resposta = await fetch(PROMPTS_MANIFEST_URL, { cache: 'no-store' });
      if (!resposta.ok) throw new Error('Não foi possível carregar prompts/manifest.json.');
      const manifest = await resposta.json();
      const registros = await Promise.all(manifest.prompts.map(async item => {
        const r = await fetch('prompts/' + encodeURIComponent(item.file), { cache: 'no-store' });
        if (!r.ok) throw new Error(`Não foi possível carregar o prompt "${item.name}".`);
        return r.json();
      }));
      _promptsCache = Object.fromEntries(registros.map(p => [p.id, p]));
      return _promptsCache;
    })();
  }
  return _promptsBasePromise;
}

async function obterPrompt(id) {
  const base = await carregarPromptsBase();
  const overrides = lerOverridesPrompts();
  const prompt = overrides[id] || base[id];
  if (!prompt) throw new Error(`Prompt "${id}" não encontrado.`);
  return prompt;
}

function preencherVariaveisPrompt(texto, valores) {
  return texto.replace(/\{\{([a-z_]+)\}\}/gi, (token, chave) =>
    Object.prototype.hasOwnProperty.call(valores, chave) ? String(valores[chave]) : token);
}

function slugPrompt(texto) {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

async function montarPrompt(materia) {
  const prompt = await obterPrompt('mapa-estudos');
  return preencherVariaveisPrompt(prompt.template, { materia });
}

async function montarPromptAula(materia, numero, modulo) {
  const prompt = await obterPrompt('geracao-aulas');
  return preencherVariaveisPrompt(prompt.template, {
    materia, numero, modulo, nome_arquivo: `modulo-${numero}-${slugPrompt(materia)}.epub`
  });
}

async function copiarTexto(texto) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    const area = Object.assign(document.createElement('textarea'), { value: texto });
    (document.querySelector('dialog[open]') || document.body).append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
}
