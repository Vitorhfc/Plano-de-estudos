const $ = id => document.getElementById(id);

// Cria elementos usando textContent, sem risco de injeção de HTML
function el(tag, props = {}, ...filhos) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...filhos);
  return node;
}

function opcoes(select, valores, vazio) {
  select.replaceChildren(new Option(vazio, ''), ...valores.map(v => new Option(v, v)));
}

function campo(nome, controle) {
  controle.name = nome;
  return el('label', {}, nome, controle);
}

const UI = {
  montarFiltros() {
    opcoes($('fProva'), ENUMS['Prova'], 'Todas as provas');
    opcoes($('fPrioridade'), ENUMS['Prioridade'], 'Todas as prioridades');
    opcoes($('fStatus'), ENUMS['Status'], 'Todos os status');
  },

  resumo(itens) {
    const conta = (c, v) => itens.filter(i => i[c] === v).length;
    const dados = [
      [itens.length, 'matérias'],
      [conta('Status', 'Estudando'), 'estudando'],
      [conta('Status', 'Não iniciado'), 'não iniciadas'],
      [conta('Prioridade', 'Alta'), 'com prioridade alta']
    ];
    $('resumo').replaceChildren(...dados.map(([n, t]) => el('div', {}, el('b', { textContent: n }), t)));
  },

  lista(itens, aoAbrir) {
    $('lista').replaceChildren(...itens.map(item => {
      const qtd = CAMPOS.modulos.filter(m => String(item[m] ?? '').trim()).length;
      const info = [item['Prova'], item['Prioridade'] && 'prioridade ' + item['Prioridade'].toLowerCase(), qtd + ' módulos']
        .filter(Boolean).join(', ');
      const botao = el('button', { type: 'button', onclick: () => aoAbrir(item) },
        el('strong', { textContent: item[CAMPOS.materia] }),
        el(item['Status'] === 'Estudando' ? 'mark' : 'span', { textContent: item['Status'] || 'Sem status' }),
        el('small', { textContent: info }),
        el('small', { textContent: item[CAMPOS.proximo] ? 'Próximo: ' + item[CAMPOS.proximo] : '' }));
      return el('li', {}, botao);
    }));
  },

  formulario(item) {
    const valor = n => String(item?.[n] ?? '');
    const texto = (n, tag = 'input') => campo(n, el(tag, { value: valor(n) }));
    const selects = Object.entries(ENUMS).map(([nome, lista]) => {
      const s = el('select');
      opcoes(s, lista, 'Selecione');
      s.value = valor(nome);
      return campo(nome, s);
    });
    const materia = texto(CAMPOS.materia);
    materia.lastChild.required = true;
    const preenchidos = CAMPOS.modulos.some(m => valor(m));

    $('tituloForm').textContent = item ? 'Editar matéria' : 'Nova matéria';
    $('btnExcluir').hidden = !item;
    $('erroForm').textContent = '';
    $('campos').replaceChildren(
      materia,
      el('div', { className: 'trio' }, ...selects),
      texto(CAMPOS.topicos, 'textarea'),
      texto(CAMPOS.proximo),
      el('details', { open: preenchidos },
        el('summary', { textContent: 'Módulos' }),
        el('div', { className: 'modulos' }, ...CAMPOS.modulos.map(m => texto(m, 'textarea'))))
    );
    $('dlgMateria').showModal();
  }
};
