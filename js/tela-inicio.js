(function () {
  'use strict';
  const el = App.el;
  let grade;

  function cartao(item, i) {
    const { mapa } = item;
    const total = mapa.fases.reduce((n, f) => n + f.modulos.length, 0);
    return el('article', { class: 'cartao' },
      el('div', { class: `capa capa-${i % 3}`, 'aria-hidden': 'true' }, mapa.tema.slice(0, 1).toUpperCase()),
      el('h2', { text: mapa.tema }),
      el('p', { text: `${mapa.fases.length} fase(s), ${total} módulo(s)` }),
      el('button', { class: 'botao', type: 'button', text: 'Gerar aula',
        onclick: () => { App.mapaEscolhido = item.id; location.hash = '#/conteudo'; } }),
      el('details', {}, el('summary', { text: 'Ver módulos' }),
        el('div', { class: 'fases' }, mapa.fases.map((f) => el('div', {}, el('strong', { text: f.nome }),
          el('ol', {}, f.modulos.map((m) => el('li', { text: m.titulo }))))))));
  }

  function aoEntrar() {
    const { mapas } = App.dados.ler();
    grade.replaceChildren(...(mapas.length ? mapas.map(cartao) : [el('div', { class: 'vazio' },
      el('p', { text: 'Você ainda não tem mapas. Crie o primeiro.' }),
      el('a', { class: 'botao', href: '#/mapa', text: 'Criar mapa' }))]));
  }

  App.rotas.registrar('inicio', {
    iniciar(secao) { grade = secao.querySelector('.cartoes'); },
    aoEntrar
  });
})();
