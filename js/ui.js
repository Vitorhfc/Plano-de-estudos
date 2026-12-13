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
  return el('label', { className: 'campo' }, el('span', { className: 'rotulo', textContent: nome }), controle);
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
      { valor: itens.length, rotulo: 'matérias', tom: '' },
      { valor: conta('Status', 'Estudando'), rotulo: 'estudando', tom: 'stat--ativo' },
      { valor: conta('Status', 'Não iniciado'), rotulo: 'não iniciadas', tom: '' },
      { valor: conta('Prioridade', 'Alta'), rotulo: 'com prioridade alta', tom: 'stat--alerta' }
    ];
    $('resumo').replaceChildren(...dados.map(({ valor, rotulo, tom }) =>
      el('div', { className: ('stat ' + tom).trim() },
        el('b', { className: 'stat__valor', textContent: valor }),
        el('span', { className: 'stat__rotulo', textContent: rotulo }))));
  },

  lista(itens, aoAbrir) {
    $('lista').replaceChildren(...itens.map(item => el('li', {}, this.cartao(item, aoAbrir))));
  },

  cartao(item, aoAbrir) {
    const total = CAMPOS.modulos.filter(m => String(item[m] ?? '').trim()).length;
    const feitos = CAMPOS.concluidos.filter(c => marcado(item[c])).length;
    const prioridade = item['Prioridade'];
    const status = item['Status'];

    const topo = el('span', { className: 'cartao__topo' },
      el('strong', { className: 'cartao__titulo', textContent: item[CAMPOS.materia] }),
      el('span', { className: status === 'Estudando' ? 'selo selo--ativo' : 'selo', textContent: status || 'Sem status' }));

    const meta = el('span', { className: 'cartao__meta' },
      ...[
        item['Prova'] && el('span', { className: 'chip', textContent: item['Prova'] }),
        prioridade && el('span', { className: 'chip chip--prioridade', textContent: 'Prioridade ' + prioridade.toLowerCase() })
      ].filter(Boolean));

    const progresso = el('span', { className: 'cartao__progresso' },
      el('progress', { className: 'progresso', max: Math.max(total, 1), value: feitos }),
      el('span', { textContent: feitos + ' de ' + total + ' módulos concluídos' }));

    const atual = item[CAMPOS.atual] &&
      el('span', { className: 'cartao__atual', textContent: 'Tópico atual: módulo ' + item[CAMPOS.atual] });

    const botao = el('button', { type: 'button', className: 'cartao', onclick: () => aoAbrir(item) },
      ...[topo, meta, progresso, atual].filter(Boolean));
    botao.dataset.prioridade = prioridade || '';
    if (total && feitos === total) botao.dataset.completo = '';
    return botao;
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
    const botao = el('button', { type: 'button', className: 'pequeno', textContent: 'Copiar prompt de aula' });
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
    const estudar = el('button', { type: 'button', className: 'pequeno', textContent: 'Estudar agora',
      onclick: () => { seletor().value = String(i + 1); seletor().scrollIntoView({ block: 'center' }); } });
    area.oninput = atualizar;
    atualizar();
    return el('div', { className: 'modulo' }, rotulo,
      el('div', { className: 'modulo__acoes' },
        el('label', { className: 'check' }, check, 'Concluído'), estudar, botao));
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
      el('div', { className: 'campos__trio' }, ...selects),
      this.seletorAtual(valor(CAMPOS.atual)),
      el('details', { className: 'painel', open: preenchidos },
        el('summary', { textContent: 'Módulos' }),
        el('div', { className: 'modulos' }, ...CAMPOS.modulos.map((m, i) => this.modulo(texto(m, 'textarea'), i, marcado(item?.[CAMPOS.concluidos[i]])))))
    );
    $('dlgMateria').showModal();
  }
};
