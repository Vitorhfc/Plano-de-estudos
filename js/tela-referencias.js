(function () {
  'use strict';
  const el = App.el;
  const ORIGENS = [['mapa', 'Mapa inteiro'], ['modulo', 'Um módulo'], ['tema', 'Tema digitado']];
  let origem = 'tema', pagos, selMapa, selModulo, tema, saida, botoes, caixas, radios, mapas = [];

  const mapaAtual = () => mapas.find((m) => m.id === selMapa.value)?.mapa;
  const modulos = (mapa) => mapa.fases.flatMap((f) => f.modulos);

  function escopo() {
    if (origem === 'tema') return tema.value.trim();
    const mapa = mapaAtual();
    if (!mapa) return '';
    const base = { tema: mapa.tema, objetivo: mapa.objetivo };
    if (origem === 'modulo') base.modulo = modulos(mapa).find((m) => m.id === selModulo.value);
    else base.fases = mapa.fases.map((f) => ({ fase: f.nome, modulos: f.modulos.map((m) => ({ titulo: m.titulo, topicos: m.topicos })) }));
    return JSON.stringify(base, null, 2);
  }

  function atualizar() {
    caixas.mapa.hidden = origem === 'tema';
    caixas.modulo.hidden = origem !== 'modulo';
    caixas.tema.hidden = origem !== 'tema';
    const assunto = escopo(), t = App.templates.referencias;
    saida.value = assunto
      ? App.montarPrompt(t.base, { escopo: assunto, regra_pagos: pagos.checked ? t.comPagos : t.semPagos })
      : 'Digite o tema para gerar o prompt.';
    botoes.forEach((b) => { b.disabled = !assunto; });
  }

  function listarModulos() {
    const mapa = mapaAtual(), anterior = selModulo.value;
    selModulo.replaceChildren(...(mapa ? mapa.fases.map((f) =>
      el('optgroup', { label: f.nome }, f.modulos.map((m) => el('option', { value: m.id, text: m.titulo })))) : []));
    selModulo.value = anterior;
    if (selModulo.selectedIndex < 0) selModulo.selectedIndex = 0;
    atualizar();
  }

  function aoEntrar() {
    mapas = App.dados.ler().mapas;
    const anterior = selMapa.value;
    selMapa.replaceChildren(...mapas.map((m) => el('option', { value: m.id, text: m.mapa.tema })));
    selMapa.value = anterior;
    if (selMapa.selectedIndex < 0) selMapa.selectedIndex = 0;
    radios.forEach((r) => { r.disabled = r.value !== 'tema' && !mapas.length; });
    if (!mapas.length) origem = 'tema';
    radios.forEach((r) => { r.checked = r.value === origem; });
    listarModulos();
  }

  const campo = (rotulo, controle) => el('div', { class: 'campo' }, el('label', { for: controle.id, text: rotulo }), controle);

  function iniciar(secao) {
    selMapa = el('select', { id: 'ref-mapa', onchange: () => { selModulo.value = ''; listarModulos(); } });
    selModulo = el('select', { id: 'ref-modulo', onchange: atualizar });
    tema = el('input', { id: 'ref-tema', placeholder: 'português', oninput: atualizar });
    pagos = el('input', { type: 'checkbox', onchange: atualizar });
    saida = el('textarea', { class: 'saida', id: 'ref-prompt', readonly: true });
    radios = ORIGENS.map(([valor]) => el('input', { type: 'radio', name: 'origem', value: valor,
      onchange: () => { origem = valor; atualizar(); } }));
    caixas = { mapa: campo('Mapa', selMapa), modulo: campo('Módulo', selModulo), tema: campo('Tema', tema) };
    botoes = [
      el('button', { class: 'botao', type: 'button', text: 'Copiar prompt', onclick: () => App.copiar(saida.value) }),
      el('button', { class: 'botao botao-secundario', type: 'button', text: 'Baixar .txt', onclick: () => App.baixar('prompt-referencias.txt', saida.value) })
    ];
    secao.querySelector('.grade').append(
      el('div', { class: 'bloco bloco-principal' }, el('h2', { text: 'Sobre o quê' }),
        el('fieldset', { class: 'opcoes' }, el('legend', { text: 'Origem' }),
          ORIGENS.map(([, nome], i) => el('label', { class: 'opcao' }, radios[i], nome))),
        Object.values(caixas)),
      el('div', { class: 'bloco bloco-lateral' }, el('h2', {}, el('label', { for: 'ref-prompt', text: 'Prompt' })),
        saida, el('div', { class: 'acoes' }, botoes)),
      el('div', { class: 'bloco bloco-menor' },
        el('label', { class: 'opcao' }, pagos, el('span', {}, el('strong', { text: 'Incluir conteúdos pagos' }), el('br'),
          'Vale para vídeos, cursos, sites e ferramentas. Livros aparecem sempre, gratuitos ou pagos.'))));
  }

  App.rotas.registrar('referencias', { iniciar, aoEntrar });
})();
