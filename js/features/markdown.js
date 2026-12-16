// Markdown básico para DOM. Só cria nós e texto: HTML do arquivo nunca é interpretado.
const INLINE = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*\s][^*]*\*|\[[^\]]+\]\([^)\s]+\))/;
const ITEM = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;
const BLOCO = /^(\s*$|#{1,6}\s|```|>|\s*([-*+]|\d+[.)])\s|(-{3,}|\*{3,})\s*$|\|)/;

function el(tag, texto) {
  const e = document.createElement(tag);
  if (texto !== undefined) e.textContent = texto;
  return e;
}

function inline(destino, texto) {
  for (const parte of texto.split(INLINE)) {
    if (!parte) continue;
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(parte);
    if (parte.startsWith('`') && parte.length > 2 && parte.endsWith('`')) destino.append(el('code', parte.slice(1, -1)));
    else if (parte.startsWith('**') && parte.length > 4 && parte.endsWith('**')) {
      const forte = el('strong');
      inline(forte, parte.slice(2, -2));
      destino.append(forte);
    } else if (parte.startsWith('*') && parte.length > 2 && parte.endsWith('*')) {
      const enfase = el('em');
      inline(enfase, parte.slice(1, -1));
      destino.append(enfase);
    } else if (link && /^https?:\/\//i.test(link[2])) {
      const a = el('a', link[1]);
      Object.assign(a, { href: link[2], target: '_blank', rel: 'noopener noreferrer' });
      destino.append(a);
    } else destino.append(parte);
  }
}

const celulas = (linha) => linha.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());

export function renderizarMarkdown(fonte) {
  const raiz = document.createDocumentFragment();
  const linhas = fonte.replace(/\r\n?/g, '\n').split('\n');
  let i = 0;
  const coletar = (teste) => {
    const grupo = [];
    while (i < linhas.length && teste(linhas[i])) grupo.push(linhas[i++]);
    return grupo;
  };
  const bloco = (tag, texto) => {
    const e = el(tag);
    inline(e, texto);
    raiz.append(e);
    return e;
  };

  while (i < linhas.length) {
    const linha = linhas[i];
    const titulo = /^(#{1,6})\s+(.*)$/.exec(linha);
    if (!linha.trim()) i += 1;
    else if (linha.startsWith('```')) {
      i += 1;
      const codigo = coletar((l) => !l.startsWith('```'));
      i += 1;
      const pre = el('pre');
      pre.append(el('code', codigo.join('\n')));
      raiz.append(pre);
    } else if (titulo) {
      bloco(`h${titulo[1].length}`, titulo[2]);
      i += 1;
    } else if (/^(-{3,}|\*{3,})\s*$/.test(linha)) {
      raiz.append(el('hr'));
      i += 1;
    } else if (linha.startsWith('>')) {
      bloco('blockquote', coletar((l) => l.startsWith('>')).map((l) => l.replace(/^>\s?/, '')).join(' '));
    } else if (linha.startsWith('|') && /^\|[\s:|-]+$/.test(linhas[i + 1] ?? '')) {
      const [cabeca, , ...corpo] = coletar((l) => l.startsWith('|'));
      const tabela = el('table');
      for (const [n, l] of [cabeca, ...corpo].entries()) {
        const tr = tabela.insertRow();
        for (const c of celulas(l)) {
          const celula = el(n ? 'td' : 'th');
          inline(celula, c);
          tr.append(celula);
        }
      }
      raiz.append(tabela);
    } else if (ITEM.test(linha)) {
      // Listas aninhadas pela indentação.
      const pilha = [];
      while (i < linhas.length && ITEM.test(linhas[i])) {
        const [, espacos, marca, texto] = ITEM.exec(linhas[i++]);
        const nivel = espacos.length;
        while (pilha.length > 1 && nivel < pilha.at(-1).nivel) pilha.pop();
        if (!pilha.length || nivel > pilha.at(-1).nivel) {
          const lista = el(/\d/.test(marca) ? 'ol' : 'ul');
          if (/\d/.test(marca)) lista.start = parseInt(marca, 10);
          (pilha.at(-1)?.lista.lastElementChild ?? raiz).append(lista);
          pilha.push({ nivel, lista });
        }
        const li = el('li');
        inline(li, texto);
        pilha.at(-1).lista.append(li);
      }
    } else {
      // A primeira linha é sempre consumida, para nunca travar o laço.
      i += 1;
      bloco('p', [linha, ...coletar((l) => !BLOCO.test(l))].join(' '));
    }
  }
  return raiz;
}
