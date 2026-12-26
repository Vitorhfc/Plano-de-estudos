(function () {
  'use strict';
  const el = App.el;
  const OBJETIVOS = ['dominar o tema', 'prova ou concurso', 'trabalho ou projeto', 'hobby', 'outro'];
  const NIVEIS = ['fundamentos', 'intermediário', 'avançado'];
  let campos, saida, botoes, faixa, previa, entrada;
  let extra = { pai: null, anteriores: '' };

  function campo(id, rotulo, controle) {
    controle.id = 'mapa-' + id;
    return el('div', { class: 'campo' }, el('label', { for: controle.id, text: rotulo }), controle);
  }
  const selecao = (itens) => el('select', {}, itens.map((t) => el('option', { value: t, text: t })));

  function atualizar() {
    const v = Object.fromEntries(Object.entries(campos).map(([k, c]) => [k, c.value]));
    const pronto = v.tema.trim() !== '';
    saida.value = pronto ? App.montarPrompt(App.templates.mapa, {
      tema: v.tema,
      objetivo: v.detalhe.trim() ? `${v.objetivo}: ${v.detalhe.trim()}` : v.objetivo,
      profundidade: v.profundidade, foco: v.foco, modulos_anteriores: extra.anteriores
    }) : 'Preencha a matéria para gerar o prompt.';
    botoes.forEach((b) => { b.disabled = !pronto; });
    faixa.hidden = !extra.pai;
    const dados = App.dados.ler();
    dados.rascunhos.mapa = { ...v, ...extra };
    App.dados.salvar(dados);
  }

  function semExpansao() { extra = { pai: null, anteriores: '' }; atualizar(); }

  function mostrarPrevia(bruto) {
    previa.replaceChildren();
    let resultado;
    try { resultado = App.mapaDados.ler(bruto); }
    catch (erro) { previa.append(el('p', { class: 'erro', role: 'alert', text: erro.message })); return; }
    const { mapa, ajustes } = resultado;
    previa.append(
      el('h2', { text: 'Prévia: ' + mapa.tema }),
      ajustes.length ? el('ul', { class: 'erro' }, ajustes.map((a) => el('li', { text: a }))) : null,
      el('div', { class: 'fases' }, mapa.fases.map((f) => el('div', {}, el('h3', { text: f.nome }),
        el('ol', {}, f.modulos.map((m) => el('li', { text: m.titulo })))))),
      el('button', { class: 'botao', type: 'button', text: 'Salvar mapa', onclick: () => salvar(mapa) })
    );
  }

  function salvar(mapa) {
    const dados = App.dados.ler();
    dados.mapas.push({ id: App.mapaDados.novoId(), criadoEm: new Date().toISOString(), pai: extra.pai, mapa });
    if (!App.dados.salvar(dados)) return;
    previa.replaceChildren();
    entrada.value = '';
    semExpansao();
    App.mapasSalvos.desenhar();
    App.aviso('Mapa salvo.');
  }

  function expandir(item, modulo) {
    const outros = item.mapa.fases.flatMap((f) => f.modulos).filter((m) => m.id !== modulo.id);
    extra = { pai: { mapaId: item.id, moduloId: modulo.id }, anteriores: outros.map((m) => m.titulo).join('; ') };
    campos.tema.value = `${modulo.titulo} (parte de ${item.mapa.tema})`;
    atualizar();
    campos.tema.focus();
    campos.tema.scrollIntoView({ block: 'center' });
  }

  function iniciar(secao) {
    campos = {
      tema: el('input', { placeholder: 'matemática, violão, russo', required: true }),
      objetivo: selecao(OBJETIVOS),
      detalhe: el('input', { placeholder: 'nome do concurso e banca' }),
      profundidade: selecao(NIVEIS),
      foco: el('textarea', {})
    };
    const rascunho = App.dados.ler().rascunhos.mapa || {};
    for (const [k, c] of Object.entries(campos)) if (rascunho[k]) c.value = rascunho[k];
    extra = { pai: rascunho.pai || null, anteriores: rascunho.anteriores || '' };

    saida = el('textarea', { class: 'saida', id: 'mapa-prompt', readonly: true });
    botoes = [
      el('button', { class: 'botao', type: 'button', text: 'Copiar prompt', onclick: () => App.copiar(saida.value) }),
      el('button', { class: 'botao botao-secundario', type: 'button', text: 'Baixar .txt', onclick: () => App.baixar('prompt-mapa.txt', saida.value) })
    ];
    faixa = el('p', { class: 'erro' }, 'Expandindo um módulo. ',
      el('button', { class: 'botao botao-secundario', type: 'button', text: 'Cancelar expansão', onclick: () => { campos.tema.value = ''; semExpansao(); } }));
    entrada = el('textarea', {});
    previa = el('div', { 'aria-live': 'polite' });
    const arquivo = el('input', { type: 'file', accept: '.json,application/json', onchange: async () => {
      if (!arquivo.files[0]) return;
      entrada.value = await arquivo.files[0].text();
      mostrarPrevia(entrada.value);
      arquivo.value = '';
    } });
    const salvos = el('div', { class: 'bloco bloco-menor' });

    secao.querySelector('.grade').append(
      el('div', { class: 'bloco bloco-principal', oninput: atualizar }, el('h2', { text: 'O que estudar' }), faixa,
        campo('tema', 'Matéria', campos.tema), campo('objetivo', 'Objetivo', campos.objetivo),
        campo('detalhe', 'Detalhe do objetivo (opcional)', campos.detalhe),
        campo('profundidade', 'Até onde quer chegar', campos.profundidade),
        campo('foco', 'Priorizar ou deixar de fora (opcional)', campos.foco)),
      el('div', { class: 'bloco bloco-lateral' }, el('h2', {}, el('label', { for: 'mapa-prompt', text: 'Prompt' })),
        saida, el('div', { class: 'acoes' }, botoes)),
      el('div', { class: 'bloco bloco-menor' }, el('h2', { text: 'Resposta da IA' }),
        campo('json', 'Cole o JSON aqui', entrada),
        campo('arquivo', 'Ou abra um arquivo .json', arquivo),
        el('button', { class: 'botao', type: 'button', text: 'Ver prévia', onclick: () => mostrarPrevia(entrada.value) }),
        previa),
      salvos
    );
    atualizar();
    App.mapasSalvos.iniciar(salvos, expandir);
  }

  App.rotas.registrar('mapa', { iniciar });
})();
