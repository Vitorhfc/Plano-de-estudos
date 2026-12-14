// Leitura de EPUB: metadados, ordem de leitura (spine), sumário e conteúdo dos capítulos
const Epub = {
  TIPOS: { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml' },

  // Caminho relativo a um arquivo do pacote -> { caminho, fragmento }
  resolver(base, href) {
    const url = new URL(href, 'http://epub/' + base);
    let caminho = url.pathname.slice(1);
    try { caminho = decodeURIComponent(caminho); } catch { /* mantém o original */ }
    return { caminho, fragmento: decodeURIComponent(url.hash.slice(1)) };
  },

  base64(bytes) {
    let s = '';
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s);
  },

  async abrir(buffer) {
    const zip = await Zip.abrir(buffer);
    const utf8 = new TextDecoder();
    const texto = async nome => utf8.decode(await zip.ler(nome));
    const ler = txt => new DOMParser().parseFromString(txt, 'application/xml');
    const xml = txt => {
      let doc = ler(txt);
      // EPUBs gerados por IA às vezes trazem "&" soltos; tenta de novo escapando-os
      if (doc.getElementsByTagName('parsererror').length) doc = ler(txt.replace(/&(?!#?\w+;)/g, '&amp;'));
      if (doc.getElementsByTagName('parsererror').length) throw new Error('O EPUB tem um arquivo XML inválido.');
      return doc;
    };
    const tags = (no, nome) => [...no.getElementsByTagNameNS('*', nome)];

    const container = xml(await texto('META-INF/container.xml'));
    const caminhoOpf = tags(container, 'rootfile')[0]?.getAttribute('full-path');
    if (!caminhoOpf) throw new Error('EPUB sem pacote de conteúdo (content.opf).');
    const opf = xml(await texto(caminhoOpf));

    const itens = new Map();
    for (const it of tags(opf, 'item')) {
      itens.set(it.getAttribute('id'), {
        id: it.getAttribute('id'),
        caminho: this.resolver(caminhoOpf, it.getAttribute('href')).caminho,
        tipo: it.getAttribute('media-type') || '',
        propriedades: (it.getAttribute('properties') || '').split(/\s+/)
      });
    }
    const spine = tags(opf, 'itemref')
      .filter(r => r.getAttribute('linear') !== 'no')
      .map(r => itens.get(r.getAttribute('idref')))
      .filter(Boolean);
    if (!spine.length) throw new Error('O EPUB não tem capítulos.');

    const meta = nome => tags(opf, nome)[0]?.textContent.trim() || '';
    const indicePorCaminho = new Map(spine.map((it, i) => [it.caminho, i]));

    // Sumário: nav.xhtml (EPUB 3) ou toc.ncx (EPUB 2); sem nenhum dos dois, usa a lista de capítulos
    const sumario = [];
    const adicionar = (titulo, href, base, nivel) => {
      if (!href) return;
      const { caminho, fragmento } = this.resolver(base, href);
      const indice = indicePorCaminho.get(caminho);
      if (indice !== undefined) sumario.push({ titulo: titulo.replace(/\s+/g, ' ').trim() || 'Sem título', indice, fragmento, nivel });
    };
    try {
      const nav = [...itens.values()].find(it => it.propriedades.includes('nav'));
      const ncx = [...itens.values()].find(it => it.tipo === 'application/x-dtbncx+xml');
      if (nav) {
        const doc = new DOMParser().parseFromString(await texto(nav.caminho), 'text/html');
        const raiz = doc.querySelector('nav[epub\\:type~="toc"]') || doc.querySelector('nav');
        const percorrer = (ol, nivel) => {
          for (const li of ol.children) {
            const a = li.querySelector(':scope > a, :scope > span');
            if (a) adicionar(a.textContent, a.getAttribute('href'), nav.caminho, nivel);
            const sub = li.querySelector(':scope > ol');
            if (sub) percorrer(sub, nivel + 1);
          }
        };
        const ol = raiz?.querySelector('ol');
        if (ol) percorrer(ol, 0);
      } else if (ncx) {
        const doc = xml(await texto(ncx.caminho));
        const percorrer = (no, nivel) => {
          for (const p of [...no.children].filter(c => c.localName === 'navPoint')) {
            adicionar(tags(p, 'text')[0]?.textContent || '', tags(p, 'content')[0]?.getAttribute('src'), ncx.caminho, nivel);
            percorrer(p, nivel + 1);
          }
        };
        const mapa = tags(doc, 'navMap')[0];
        if (mapa) percorrer(mapa, 0);
      }
    } catch { /* sumário é opcional */ }
    if (!sumario.length) spine.forEach((_, i) => sumario.push({ titulo: 'Capítulo ' + (i + 1), indice: i, fragmento: '', nivel: 0 }));

    const tipoDe = caminho => {
      const item = [...itens.values()].find(it => it.caminho === caminho);
      return item?.tipo || this.TIPOS[caminho.split('.').pop().toLowerCase()] || 'application/octet-stream';
    };
    const dataUri = async caminho => {
      try { return `data:${tipoDe(caminho)};base64,${this.base64(await zip.ler(caminho))}`; } catch { return ''; }
    };

    return {
      titulo: meta('title') || 'Sem título',
      autor: meta('creator'),
      total: spine.length,
      sumario,
      indicePorCaminho: caminho => indicePorCaminho.get(caminho),
      caminho: i => spine[i].caminho,
      tituloDoCapitulo: i => sumario.find(s => s.indice === i)?.titulo || 'Capítulo ' + (i + 1),

      // HTML do capítulo, sem scripts, estilos próprios nem recursos externos
      async capitulo(i) {
        const atual = spine[i].caminho;
        const doc = new DOMParser().parseFromString(await texto(atual), 'text/html');
        doc.querySelectorAll('script, style, link, meta, iframe, object, embed, audio, video, base, form').forEach(n => n.remove());
        Anot.limpar(doc.body); // os grifos são redesenhados pelo leitor
        for (const n of doc.body.querySelectorAll('*')) {
          for (const a of [...n.attributes]) {
            if (/^on/i.test(a.name) || a.name === 'style' || a.name === 'srcset') n.removeAttribute(a.name);
          }
        }
        for (const img of doc.body.querySelectorAll('img[src]')) {
          const src = img.getAttribute('src');
          if (/^data:/i.test(src)) continue;
          if (/^[a-z][a-z0-9+.-]*:/i.test(src)) { img.removeAttribute('src'); continue; }
          img.setAttribute('src', await dataUri(Epub.resolver(atual, src).caminho));
        }
        for (const im of doc.body.querySelectorAll('image')) {
          const ref = im.getAttribute('href') || im.getAttribute('xlink:href');
          if (!ref || /^(data:|[a-z][a-z0-9+.-]*:)/i.test(ref)) continue;
          im.setAttribute('href', await dataUri(Epub.resolver(atual, ref).caminho));
          im.removeAttribute('xlink:href');
        }
        for (const a of doc.body.querySelectorAll('a[href]')) {
          const href = a.getAttribute('href').trim();
          if (/^(https?:|mailto:)/i.test(href)) { a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener noreferrer'); continue; }
          if (/^[a-z][a-z0-9+.-]*:/i.test(href)) { a.removeAttribute('href'); continue; }
          const { caminho, fragmento } = href.startsWith('#') ? { caminho: atual, fragmento: decodeURIComponent(href.slice(1)) } : Epub.resolver(atual, href);
          a.dataset.epubCaminho = caminho;
          a.dataset.epubFragmento = fragmento;
          a.setAttribute('href', '#');
        }
        return doc.body.innerHTML;
      }
    };
  }
};
