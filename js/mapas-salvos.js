(function () {
  'use strict';
  const el = App.el;
  let caixa, aoExpandir;
  const botao = (text, onclick) => el('button', { class: 'botao botao-secundario', type: 'button', text, onclick });
  const exportar = (nome, obj) => App.baixar(nome, JSON.stringify(obj, null, 2), 'application/json');

  function excluir(item) {
    if (!window.confirm(`Excluir o mapa "${item.mapa.tema}"?`)) return;
    const dados = App.dados.ler();
    dados.mapas = dados.mapas.filter((m) => m.id !== item.id);
    if (App.dados.salvar(dados)) desenhar();
  }

  /* Aceita backup completo, um mapa exportado ou o JSON puro da IA. */
  async function importar(evento) {
    const arquivo = evento.target.files[0];
    if (!arquivo) return;
    try {
      const obj = App.mapaDados.extrair(await arquivo.text());
      const itens = Array.isArray(obj.mapas) ? obj.mapas : [obj.mapa ? obj : { mapa: obj }];
      const dados = App.dados.ler();
      let novos = 0;
      for (const item of itens) {
        if (item.id && dados.mapas.some((m) => m.id === item.id)) continue;
        dados.mapas.push({
          id: item.id || App.mapaDados.novoId(), criadoEm: item.criadoEm || new Date().toISOString(),
          pai: item.pai || null, mapa: App.mapaDados.validar(item.mapa).mapa
        });
        novos++;
      }
      if (App.dados.salvar(dados)) { desenhar(); App.aviso(`${novos} mapa(s) importado(s).`); }
    } catch (erro) { App.aviso(erro.message); }
    evento.target.value = '';
  }

  const modulo = (item, m) => el('li', {}, el('strong', { text: m.titulo }),
    m.topicos.length ? el('ul', {}, m.topicos.map((t) => el('li', { text: t }))) : null,
    m.expandir ? botao('Expandir', () => aoExpandir(item, m)) : null);

  function desenhar() {
    if (!caixa) return; // tela Mapa ainda não foi aberta
    const { mapas } = App.dados.ler();
    caixa.replaceChildren(
      el('h2', { text: 'Mapas salvos' }),
      mapas.length ? null : el('p', { text: 'Nenhum mapa ainda. Salve a resposta da IA para ele aparecer aqui.' }),
      ...mapas.map((item) => el('details', {}, el('summary', { text: item.mapa.tema }),
        el('div', { class: 'fases' }, item.mapa.fases.map((f) => el('div', {}, el('h3', { text: f.nome }), el('ol', {}, f.modulos.map((m) => modulo(item, m)))))),
        el('div', { class: 'acoes' },
          botao('Exportar mapa', () => exportar('mapa.json', item)),
          botao('Excluir mapa', () => excluir(item))))),
      el('div', { class: 'acoes' }, mapas.length ? botao('Exportar tudo', () => exportar('plano-de-estudos.json', { versao: 1, mapas })) : null),
      el('div', { class: 'campo' }, el('label', { for: 'mapa-importar', text: 'Importar mapas' }),
        el('input', { type: 'file', id: 'mapa-importar', accept: '.json,application/json', onchange: importar }))
    );
  }

  App.mapasSalvos = { iniciar(no, expandir) { caixa = no; aoExpandir = expandir; desenhar(); }, desenhar };
})();
