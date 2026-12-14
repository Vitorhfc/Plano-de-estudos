// Leitor mínimo de ZIP (suficiente para EPUB): método 0 (sem compressão) e 8 (deflate)
const Zip = {
  async abrir(buffer) {
    const u8 = new Uint8Array(buffer);
    const dv = new DataView(buffer);
    const utf8 = new TextDecoder();

    // Registro de fim do diretório central (últimos 22 bytes + comentário opcional)
    let fim = -1;
    for (let i = u8.length - 22; i >= Math.max(0, u8.length - 22 - 65535); i--) {
      if (dv.getUint32(i, true) === 0x06054b50) { fim = i; break; }
    }
    if (fim < 0) throw new Error('O arquivo não é um EPUB válido (ZIP não reconhecido).');

    const total = dv.getUint16(fim + 10, true);
    let pos = dv.getUint32(fim + 16, true);
    const entradas = new Map();
    for (let n = 0; n < total; n++) {
      if (dv.getUint32(pos, true) !== 0x02014b50) break;
      const nomeLen = dv.getUint16(pos + 28, true);
      const extraLen = dv.getUint16(pos + 30, true);
      const comentLen = dv.getUint16(pos + 32, true);
      const nome = utf8.decode(u8.subarray(pos + 46, pos + 46 + nomeLen));
      entradas.set(nome, {
        metodo: dv.getUint16(pos + 10, true),
        tamanho: dv.getUint32(pos + 20, true),
        local: dv.getUint32(pos + 42, true)
      });
      pos += 46 + nomeLen + extraLen + comentLen;
    }

    // Busca tolerante a maiúsculas/minúsculas
    const minusculas = new Map([...entradas.keys()].map(k => [k.toLowerCase(), k]));
    const achar = nome => entradas.has(nome) ? nome : minusculas.get(String(nome).toLowerCase());

    return {
      existe: nome => achar(nome) !== undefined,
      nomes: () => [...entradas.keys()],
      async ler(nome) {
        const chave = achar(nome);
        if (chave === undefined) throw new Error('Arquivo não encontrado no EPUB: ' + nome);
        const e = entradas.get(chave);
        const inicio = e.local + 30 + dv.getUint16(e.local + 26, true) + dv.getUint16(e.local + 28, true);
        const dados = u8.subarray(inicio, inicio + e.tamanho);
        if (e.metodo === 0) return dados;
        if (e.metodo !== 8) throw new Error('Compressão não suportada no EPUB.');
        const fluxo = new Blob([dados]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
        return new Uint8Array(await new Response(fluxo).arrayBuffer());
      }
    };
  }
};
