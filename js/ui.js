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
      const feitos = CAMPOS.concluidos.filter(c => marcado(item[c])).length;
      const info = [item['Prova'], item['Prioridade'] && 'prioridade ' + item['Prioridade'].toLowerCase(), feitos + ' concluídos de ' + qtd + ' módulos']
        .filter(Boolean).join(', ');
      const botao = el('button', { type: 'button', onclick: () => aoAbrir(item) },
        el('strong', { textContent: item[CAMPOS.materia] }),
        el(item['Status'] === 'Estudando' ? 'mark' : 'span', { textContent: item['Status'] || 'Sem status' }),
        el('small', { textContent: info }),
        el('small', { textContent: item[CAMPOS.atual] ? 'Tópico atual: ' + item[CAMPOS.atual] : '' }));
      return el('li', {}, botao);
    }));
  },

  // Campo do módulo com botão que copia o prompt de aula
  seletorAtual(valor) {
    const s = el('select');
    opcoes(s, CAMPOS.modulos.map((_, i) => String(i + 1)), 'Nenhum');
    s.value = valor;
    return campo(CAMPOS.atual, s);
  },

  modulo(rotulo, i, concluido) {
    const area = rotulo.lastChild;
    const botao = el('button', { type: 'button', textContent: 'Copiar prompt de aula' });
    const atualizar = () => {
      botao.hidden = !area.value.trim();
      botao.textContent = 'Copiar prompt de aula';
    };
    botao.onclick = async () => {
      const materia = $('formMateria').elements[CAMPOS.materia].value.trim();
      const ok = await copiarTexto(montarPromptAula(materia, area.value.trim()));
      botao.textContent = ok ? 'Prompt copiado' : 'Não foi possível copiar';
    };
    const check = el('input', { type: 'checkbox', name: CAMPOS.concluidos[i], checked: concluido });
    const seletor = () => $('formMateria').elements[CAMPOS.atual];
    // Ao concluir o tópico atual, avança para o próximo pendente
    check.onchange = () => {
      if (!check.checked || seletor().value !== String(i + 1)) return;
      const form = $('formMateria').elements;
      const proximo = CAMPOS.modulos.findIndex((m, j) =>
        j > i && form[m].value.trim() && !form[CAMPOS.concluidos[j]].checked);
      if (proximo >= 0) seletor().value = String(proximo + 1);
    };
    const estudar = el('button', { type: 'button', textContent: 'Estudar agora',
      onclick: () => { seletor().value = String(i + 1); seletor().scrollIntoView({ block: 'center' }); } });
    area.oninput = atualizar;
    atualizar();
    return el('div', { className: 'modulo' }, rotulo,
      el('label', { className: 'check' }, check, 'Concluído'), estudar, botao);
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
      this.seletorAtual(valor(CAMPOS.atual)),
      el('details', { open: preenchidos },
        el('summary', { textContent: 'Módulos' }),
        el('div', { className: 'modulos' }, ...CAMPOS.modulos.map((m, i) => this.modulo(texto(m, 'textarea'), i, marcado(item?.[CAMPOS.concluidos[i]])))))
    );
    $('dlgMateria').showModal();
  }
};
