(function () {
  'use strict';
  const el = App.el;
  const CHAVE = 'planoEstudos:biblioteca';
  let grade, busca, formato, arquivos = [];

  function cartao(a) {
    const seguro = /^https:\/\/(drive|docs)\.google\.com\//.test(a.link);
    return el('article', { class: 'cartao' },
      el('div', { class: `capa capa-${['PDF', 'EPUB', 'MD'].indexOf(a.formato)}`, 'aria-hidden': 'true' }, a.formato),
      el('h2', { text: a.nome }),
      el('p', { text: `${a.materia || 'Sem mapa'}: ${a.modulo || a.modulo_id}` }),
      seguro ? el('a', { class: 'botao', href: a.link, target: '_blank', rel: 'noopener', text: 'Abrir no Drive' }) : null);
  }

  function filtrar() {
    const termo = busca.value.trim().toLowerCase();
    const visiveis = arquivos.filter((a) => (!formato.value || a.formato === formato.value) &&
      `${a.nome} ${a.materia} ${a.modulo}`.toLowerCase().includes(termo));
    grade.replaceChildren(...(visiveis.length ? visiveis.map(cartao) : [el('div', { class: 'vazio' },
      el('p', { text: arquivos.length ? 'Nenhum arquivo com esse filtro.' : 'Nenhum arquivo carregado. Clique em Atualizar.' }))]));
  }

  async function atualizar(evento) {
    const b = evento.currentTarget;
    b.disabled = true;
    try {
      arquivos = await App.sync.chamar('listarArquivos');
      try { localStorage.setItem(CHAVE, JSON.stringify(arquivos)); } catch (e) { /* cache opcional */ }
      filtrar();
      App.aviso(`${arquivos.length} arquivo(s).`);
    } catch (erro) { App.aviso(erro.message); }
    b.disabled = false;
  }

  function iniciar(secao) {
    try { arquivos = JSON.parse(localStorage.getItem(CHAVE)) || []; } catch (e) { arquivos = []; }
    grade = secao.querySelector('.cartoes');
    busca = el('input', { type: 'search', placeholder: 'Buscar', 'aria-label': 'Buscar arquivo', oninput: filtrar });
    formato = el('select', { 'aria-label': 'Formato', onchange: filtrar },
      [['', 'Todos'], ['PDF', 'PDF'], ['EPUB', 'EPUB'], ['MD', 'Markdown']].map(([v, t]) => el('option', { value: v, text: t })));
    secao.querySelector('.filtros').append(busca, formato,
      el('button', { class: 'botao', type: 'button', text: 'Atualizar', onclick: atualizar }));
  }

  App.rotas.registrar('biblioteca', { iniciar, aoEntrar: filtrar });
})();
