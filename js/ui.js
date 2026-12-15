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

function icone(nome) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  const uso = document.createElementNS(ns, 'use');
  svg.setAttribute('class', 'icone');
  svg.setAttribute('aria-hidden', 'true');
  uso.setAttribute('href', '#i-' + nome);
  svg.append(uso);
  return svg;
}

// Título do módulo: tira "MÓDULO N —" da primeira linha do texto
function tituloModulo(texto) {
  const linha = String(texto ?? '').trim().split(/\r?\n/)[0] || '';
  return linha.replace(/^\W*M[ÓO]DULO\s+\d+\s*[—–:\-]?\s*/i, '').trim();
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

  // Campo "Tópico atual": só lista os módulos que existem no formulário
  seletorAtual(valor) {
    const s = el('select');
    opcoes(s, [valor].filter(Boolean), 'Nenhum'); // o resto é preenchido conforme os módulos
    s.value = valor;
    return campo(CAMPOS.atual, s);
  },

  modulo(i, texto, concluido, aoEstudar) {
    const area = el('textarea', { value: texto });
    const rotulo = campo(CAMPOS.modulos[i], area);
    const form = () => $('formMateria').elements;
    const seletor = () => form()[CAMPOS.atual];
    const check = el('input', { type: 'checkbox', name: CAMPOS.concluidos[i], checked: concluido });
    // Ao concluir o tópico atual, avança para o próximo pendente
    check.onchange = () => {
      if (!check.checked || seletor().value !== String(i + 1)) return;
      const proximo = CAMPOS.modulos.findIndex((m, j) =>
        j > i && form()[m]?.value.trim() && !form()[CAMPOS.concluidos[j]].checked);
      if (proximo >= 0) seletor().value = String(proximo + 1);
    };
    const estudar = el('button', { type: 'button', className: 'pequeno', textContent: 'Estudar agora',
      onclick: () => { seletor().value = String(i + 1); aoEstudar(); } });
    const no = el('div', { className: 'modulo' }, rotulo,
      el('div', { className: 'modulo__acoes' }, el('label', { className: 'check' }, check, 'Concluído'), estudar));
    no.dataset.indice = i;
    return no;
  },

  // Botão grande que copia o prompt para a IA gerar o módulo inteiro em um .epub
  gerarAula(alvo) {
    const form = () => $('formMateria').elements;
    const titulo = el('span', { className: 'gerar__titulo' });
    const sub = el('span', { className: 'gerar__sub' });
    const botao = el('button', { type: 'button', className: 'primario grande gerar__botao' },
      icone('varinha'), el('span', { className: 'gerar__rotulos' }, titulo, sub));
    const msg = el('p', { className: 'mensagem' });
    msg.setAttribute('role', 'status');
    const manual = el('textarea', { readOnly: true, hidden: true, rows: 6 });
    manual.setAttribute('aria-label', 'Prompt para copiar');

    const atualizar = () => {
      const i = alvo();
      botao.disabled = i < 0;
      titulo.textContent = i < 0 ? 'Gerar conteúdo da aula' : 'Gerar conteúdo da aula · módulo ' + (i + 1);
      sub.textContent = i < 0 ? 'Adicione ou importe um módulo para gerar a aula'
        : (tituloModulo(form()[CAMPOS.modulos[i]].value) || 'Copia o prompt que pede o módulo inteiro em um arquivo EPUB');
    };

    botao.onclick = async () => {
      const i = alvo();
      if (i < 0) return;
      const materia = form()[CAMPOS.materia].value.trim() || 'esta matéria';
      const prompt = await montarPromptAula(materia, i + 1, form()[CAMPOS.modulos[i]].value.trim());
      const ok = await copiarTexto(prompt);
      manual.hidden = ok;
      if (!ok) { manual.value = prompt; manual.select(); }
      msg.dataset.tipo = ok ? 'sucesso' : '';
      msg.textContent = ok
        ? 'Prompt copiado. Cole em um chat de IA que crie arquivos, baixe o .epub e abra em "Ler EPUB".'
        : 'Não foi possível copiar sozinho. Copie o texto abaixo.';
    };

    const bloco = el('section', { className: 'gerar' }, botao, msg, manual);
    return { bloco, atualizar };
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

    const form = () => $('formMateria').elements;
    const lista = el('div', { className: 'modulos' });
    const contagem = el('span', { className: 'selo' });
    const vazio = el('p', { className: 'modulos__vazio',
      textContent: 'Nenhum módulo ainda. Use "Gerar e importar mapa" ou adicione um módulo manualmente.' });
    const adicionar = el('button', { type: 'button', className: 'pequeno' });
    const campoAtual = this.seletorAtual(valor(CAMPOS.atual));
    const seletor = campoAtual.lastChild;

    // Módulos que aparecem no formulário (só os preenchidos, mais os que a pessoa adicionar)
    const visiveis = () => [...lista.children].map(n => Number(n.dataset.indice));
    const preenchido = i => Boolean(form()[CAMPOS.modulos[i]]?.value.trim());

    // Módulo da aula: o tópico atual; se estiver vazio, o primeiro pendente
    const alvo = () => {
      const escolhido = Number(seletor.value) - 1;
      if (escolhido >= 0 && preenchido(escolhido)) return escolhido;
      const cheios = visiveis().filter(preenchido);
      return cheios.find(i => !form()[CAMPOS.concluidos[i]].checked) ?? cheios[0] ?? -1;
    };
    const gerar = this.gerarAula(alvo);

    const sincronizar = () => {
      const idx = visiveis();
      const guardado = seletor.value;
      const valores = [...new Set([...idx.map(i => String(i + 1)), guardado].filter(Boolean))]
        .sort((a, b) => a - b);
      seletor.replaceChildren(new Option('Nenhum', ''), ...valores.map(v => {
        const t = tituloModulo(form()[CAMPOS.modulos[v - 1]]?.value);
        return new Option(t ? `Módulo ${v} — ${t}` : 'Módulo ' + v, v);
      }));
      seletor.value = guardado;
      const proximo = CAMPOS.modulos.findIndex((_, i) => !idx.includes(i));
      vazio.hidden = idx.length > 0;
      contagem.hidden = !idx.length;
      contagem.textContent = idx.length;
      adicionar.hidden = proximo < 0;
      adicionar.textContent = 'Adicionar módulo ' + (proximo + 1);
      adicionar.dataset.indice = proximo;
      gerar.atualizar();
    };

    const inserir = (i, conteudo, concluido) => {
      const no = this.modulo(i, conteudo, concluido, () => {
        sincronizar();
        gerar.bloco.scrollIntoView({ block: 'center', behavior: 'smooth' });
      });
      const depois = [...lista.children].find(n => Number(n.dataset.indice) > i);
      lista.insertBefore(no, depois ?? null);
      return no;
    };

    adicionar.onclick = () => {
      const no = inserir(Number(adicionar.dataset.indice), '', false);
      sincronizar();
      no.querySelector('textarea').focus();
    };

    CAMPOS.modulos.forEach((m, i) => {
      if (valor(m).trim()) inserir(i, valor(m), marcado(item?.[CAMPOS.concluidos[i]]));
    });

    $('tituloForm').textContent = item ? 'Editar matéria' : 'Nova matéria';
    $('btnExcluir').hidden = !item;
    $('erroForm').textContent = '';
    $('campos').replaceChildren(
      materia,
      el('div', { className: 'campos__trio' }, ...selects),
      campoAtual,
      gerar.bloco,
      el('details', { className: 'painel', open: true },
        el('summary', {}, el('span', { className: 'painel__titulo' }, 'Módulos', contagem)),
        vazio, lista,
        el('div', { className: 'painel__rodape' }, adicionar))
    );
    // Mudanças nos campos atualizam o botão de gerar aula e a lista de tópicos
    $('campos').oninput = $('campos').onchange = e => {
      if (e.target.tagName === 'TEXTAREA') sincronizar(); else gerar.atualizar();
    };
    sincronizar();
    $('dlgMateria').showModal();
  }
};
