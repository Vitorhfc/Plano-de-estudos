// Chamada direta à API do Gemini (opcional).
const MODELO_PADRAO = 'gemini-3.8-flash';

async function gerarComGemini({ prompt, chave, modelo, signal }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelo)}:generateContent`;
  const resposta = await fetch(url, {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': chave },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json' },
    }),
  });

  const corpo = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    const detalhe = corpo?.error?.message || resposta.statusText;
    const dica = [429, 503].includes(resposta.status) ? ' Espere um pouco e tente de novo.' : '';
    throw new Error(`Gemini respondeu ${resposta.status}: ${detalhe}${dica}`);
  }

  const candidato = corpo?.candidates?.[0];
  if (candidato?.finishReason === 'MAX_TOKENS') {
    throw new Error('A resposta foi cortada por tamanho. Use um tema mais específico.');
  }
  const texto = (candidato?.content?.parts || [])
    .filter((p) => !p.thought)
    .map((p) => p.text || '')
    .join('');
  if (!texto) throw new Error('O Gemini não devolveu texto. Tente de novo ou mude o tema.');
  return texto;
}
