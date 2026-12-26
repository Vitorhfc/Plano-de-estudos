// Leitor mínimo de ZIP (suficiente para EPUB): método 0 (sem compressão) e 8 (deflate)
const Zip = {
  crc(dados) {
    let c = -1;
    for (const b of dados) {
      c ^= b;
      for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xEDB88320 & -(c & 1));
    }
    return (c ^ -1) >>> 0;
  },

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
        crc: dv.getUint32(pos + 16, true),
        real: dv.getUint32(pos + 24, true),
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
      // Novo ZIP: copia as entradas intactas (mantém "mimetype" em primeiro) e troca as alteradas
      gravar(mudancas) {
        const novos = new Map([...mudancas].map(([n, d]) => [achar(n) ?? n, d]));
        const partes = [], central = [];
        let offset = 0;
        const nomes = new Set([...entradas.keys(), ...novos.keys()]);
        for (const nome of nomes) {
          let e = entradas.get(nome), dados = novos.get(nome);
          if (dados) e = { metodo: 0, crc: Zip.crc(dados), tamanho: dados.length, real: dados.length };
          else {
            const ini = e.local + 30 + dv.getUint16(e.local + 26, true) + dv.getUint16(e.local + 28, true);
            dados = u8.subarray(ini, ini + e.tamanho);
          }
          const n = new TextEncoder().encode(nome);
          const cabecalho = (tam, assinatura, base) => {
            const h = new DataView(new ArrayBuffer(tam));
            h.setUint32(0, assinatura, true);
            h.setUint16(4, 20, true);
            if (base === 10) h.setUint16(6, 20, true);
            h.setUint16(base - 2, 0x0800, true);
            h.setUint16(base, e.metodo, true);
            h.setUint16(base + 4, 0x21, true);
            h.setUint32(base + 6, e.crc, true);
            h.setUint32(base + 10, e.tamanho, true);
            h.setUint32(base + 14, e.real, true);
            h.setUint16(base + 18, n.length, true);
            return h;
          };
          const c = cabecalho(46, 0x02014b50, 10);
          c.setUint32(42, offset, true);
          central.push(c, n);
          partes.push(cabecalho(30, 0x04034b50, 8), n, dados);
          offset += 30 + n.length + dados.length;
        }
        const f = new DataView(new ArrayBuffer(22));
        f.setUint32(0, 0x06054b50, true);
        f.setUint16(8, nomes.size, true);
        f.setUint16(10, nomes.size, true);
        f.setUint32(12, central.reduce((s, p) => s + p.byteLength, 0), true);
        f.setUint32(16, offset, true);
        return new Blob([...partes, ...central, f], { type: 'application/epub+zip' });
      },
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
