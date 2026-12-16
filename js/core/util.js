// Utilidades puras. Não depende de nenhum arquivo.

/** Gera um identificador único. */
export function novoId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  // Fallback para contextos sem randomUUID (ex.: página sem HTTPS).
  const aleatorio = () => Math.random().toString(16).slice(2, 10).padEnd(8, '0');
  return `${Date.now().toString(16)}-${aleatorio()}-${aleatorio()}`;
}

/** Data e hora atuais em ISO 8601 (UTC). */
export function agora() {
  return new Date().toISOString();
}

/** Texto sem acentos, minúsculo, com hífens: "Língua Portuguesa" -> "lingua-portuguesa". */
export function slug(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const SUBSTITUICOES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** Escapa texto para uso seguro dentro de HTML (conteúdo e atributos). */
export function escapar(texto) {
  return String(texto ?? '').replace(/[&<>"']/g, (c) => SUBSTITUICOES[c]);
}