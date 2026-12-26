(function () {
  'use strict';
  const el = App.el;
  const FORMATOS = [
    ['pdf', 'PDF', 'Arquivo diagramado para ler ou imprimir.'],
    ['epub', 'EPUB', 'Livro que se ajusta à tela do leitor.'],
    ['md', 'Markdown', 'A IA responde no próprio chat.']
  ];
  let aviso, form, lateral, selMapa, selModulo, resumo, saida, formato = 'pdf', mapas = [];

  const mapaAtual = () => mapas.find((m) => m.id === selMapa.value);
  const moduloAtual = () => mapaAtual()?.mapa.fases.flatMap((f) => f.modulos).find((m) => m.id === selModulo.value);

  function atualizar() {
    const item = mapaAtual(), modulo = moduloAtual();
    if (!item || !modulo) return;
    const t = App.templates.conteudo;
    resumo.replaceChildren(
      el('p', { text: modulo.descricao }),
      el('ul', {}, modulo.topicos.map((x) => el('li', { text: x }))));
    saida.value = App.montarPrompt(t.base, {
      formato: FORMATOS.find((f) => f[0] === formato)[1],
      regras_formato: t[formato],
      modulo: JSON.stringify({ tema: item.mapa.tema, objetivo: item.mapa.objetivo, modulo }, null, 2)
    });
  }

  function listarModulos() {
    const anterior = selModulo.value;
    selModulo.replaceChildren(...mapaAtual().mapa.fases.map((f) =>
      el('optgroup', { label: f.nome }, f.modulos.map((m) => el('option', { value: m.id, text: m.titulo })))));
    selModulo.value = anterior;
    if (selModulo.selectedIndex < 0) selModulo.selectedIndex = 0;
    atualizar();
  }

  /* Recarrega a cada entrada, pois os mapas podem ter mudado na outra tela. */
  function aoEntrar() {
    mapas = App.dados.ler().mapas;
    aviso.hidden = mapas.length > 0;
    form.hidden = lateral.hidden = !mapas.length;
    if (!mapas.length) return;
    const anterior = App.mapaEscolhido || selMapa.value;
    App.mapaEscolhido = null;
    selMapa.replaceChildren(...mapas.map((m) => el('option', { value: m.id, text: m.mapa.tema })));
    selMapa.value = anterior;
    if (selMapa.selectedIndex < 0) selMapa.selectedIndex = 0;
    listarModulos();
  }

  function iniciar(secao) {
    selMapa = el('select', { id: 'conteudo-mapa', onchange: () => { selModulo.value = ''; listarModulos(); } });
    selModulo = el('select', { id: 'conteudo-modulo', onchange: atualizar });
    resumo = el('div', {});
    saida = el('textarea', { class: 'saida', id: 'conteudo-prompt', readonly: true });
    aviso = el('div', { class: 'bloco bloco-principal' }, el('h2', { text: 'Nenhum mapa salvo' }),
      el('p', { text: 'A aula é gerada a partir de um módulo. Crie e salve um mapa primeiro.' }),
      el('a', { class: 'botao', href: '#/mapa', text: 'Criar um mapa' }));
    form = el('div', { class: 'bloco bloco-principal' }, el('h2', { text: 'O que ensinar' }),
      el('div', { class: 'campo' }, el('label', { for: 'conteudo-mapa', text: 'Mapa' }), selMapa),
      el('div', { class: 'campo' }, el('label', { for: 'conteudo-modulo', text: 'Módulo' }), selModulo),
      resumo,
      el('fieldset', { class: 'opcoes' }, el('legend', { text: 'Formato' }),
        FORMATOS.map(([valor, nome, linha]) => el('label', { class: 'opcao' },
          el('input', { type: 'radio', name: 'formato', value: valor, checked: valor === formato,
            onchange: () => { formato = valor; atualizar(); } }),
          el('span', {}, el('strong', { text: nome }), el('br'), linha)))));
    lateral = el('div', { class: 'bloco bloco-lateral' },
      el('h2', {}, el('label', { for: 'conteudo-prompt', text: 'Prompt' })), saida,
      el('div', { class: 'acoes' },
        el('button', { class: 'botao', type: 'button', text: 'Copiar prompt', onclick: () => App.copiar(saida.value) }),
        el('button', { class: 'botao botao-secundario', type: 'button', text: 'Baixar .txt', onclick: () => App.baixar('prompt-conteudo.txt', saida.value) })));
    secao.querySelector('.grade').append(aviso, form, lateral);
  }

  App.rotas.registrar('conteudo', { iniciar, aoEntrar });
})();
