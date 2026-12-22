(() => {
  const raiz = document.getElementById('app');
  const { dados } = Store;
  let ocultarFeitos = false;
  let geracao = null; // AbortController da chamada em andamento
  let avisosPendentes = [];
  const abertos = new Set(); // cards de módulo que estão expandidos

  // ---------- utilidades ----------
  // Cria elementos sem innerHTML: o conteúdo vem de IA e de arquivos.
  function h(tag, props = {}, ...filhos) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k in el) el[k] = v;
      else el.setAttribute(k, v);
    }
    el.append(...filhos.flat().filter((f) => f !== null && f !== undefined && f !== false));
    return el;
  }

  function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('visivel');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => el.classList.remove('visivel'), 3000);
  }

  async function copiar(conteudo, mensagem) {
    try {
      await navigator.clipboard.writeText(conteudo);
      toast(mensagem);
    } catch {
      prompt('Copie o texto abaixo:', conteudo);
    }
  }

  function baixar(nome, objeto) {
    const blob = new Blob([JSON.stringify(objeto, null, 2)], { type: 'application/json' });
    const a = h('a', { href: URL.createObjectURL(blob), download: nome });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'mapa';

  const escolherArquivo = (rotulo, aoLer) => h('label', { className: 'btn' }, rotulo,
    h('input', {
      type: 'file', accept: '.json,application/json', hidden: true,
      onchange: async (e) => {
        const arquivo = e.target.files[0];
        e.target.value = '';
        if (!arquivo) return;
        try { aoLer(await arquivo.text()); } catch (erro) { alert(erro.message); }
      },
    }));

  const promptAtual = () => dados.config.prompt || PROMPT_PADRAO;
  const buscar = (id) => dados.mapas.find((r) => r.id === id);

  // ---------- criação de mapas ----------
  function criarMapa(textoJson) {
    const { mapa, avisos } = Mapa.normalizar(Mapa.extrairJson(textoJson));
    const registro = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      criadoEm: new Date().toISOString(),
      mapa,
      progresso: {},
      pai: dados.rascunho?.pai || null,
    };
    dados.mapas.push(registro);
    dados.rascunho = null;
    Store.salvar();
    avisosPendentes = avisos;
    location.hash = `#/mapa/${registro.id}`;
  }

  function telaInicio() {
    const r = dados.rascunho || { tema: '', objetivo: '', modulosAnteriores: [], pai: null, json: '' };
    const guardar = () => { dados.rascunho = r; Store.salvar(); };

    const tema = h('input', { id: 'tema', value: r.tema, placeholder: 'Ex.: violão, equação do 3º grau, russo',
      oninput: (e) => { r.tema = e.target.value; guardar(); } });
    const objetivo = h('input', { id: 'objetivo', value: r.objetivo, placeholder: 'Ex.: ENEM, tocar em roda de amigos',
      oninput: (e) => { r.objetivo = e.target.value; guardar(); } });
    const json = h('textarea', { id: 'json', rows: 8, value: r.json || '', placeholder: '{ "tema": "...", "fases": [ ... ] }',
      oninput: (e) => { r.json = e.target.value; guardar(); } });
    const erro = h('p', { className: 'erro', role: 'alert' });

    const montar = () => {
      if (!tema.value.trim()) { erro.textContent = 'Informe o tema.'; tema.focus(); return null; }
      erro.textContent = '';
      return Mapa.montarPrompt(promptAtual(), r);
    };

    const tentarCriar = (conteudo) => {
      try { criarMapa(conteudo); } catch (e) { erro.textContent = e.message; }
    };

    const botaoGerar = h('button', { className: 'btn', onclick: async () => {
      if (geracao) { geracao.abort(); return; }
      const texto = montar();
      if (!texto) return;
      const chave = Store.lerApiKey();
      if (!chave) { erro.textContent = 'Cadastre sua chave do Gemini em Configurações, ou use "Copiar prompt".'; return; }
      geracao = new AbortController();
      const { signal } = geracao;
      botaoGerar.textContent = 'Gerando… (clique para cancelar)';
      try {
        const resposta = await gerarComGemini({
          prompt: texto, chave, modelo: dados.config.modelo || MODELO_PADRAO, signal,
        });
        if (signal.aborted) return;
        // Guarda a resposta antes de validar, para não perder se der erro.
        r.json = json.value = resposta;
        guardar();
        tentarCriar(resposta);
      } catch (e) {
        if (e.name !== 'AbortError') erro.textContent = e.message;
      } finally {
        geracao = null;
        botaoGerar.textContent = 'Gerar com Gemini';
      }
    } }, 'Gerar com Gemini');

    const lista = [...dados.mapas].reverse().map((reg) => {
      const p = Mapa.progresso(reg);
      return h('a', { className: 'card item-mapa', href: `#/mapa/${reg.id}` },
        h('strong', {}, reg.mapa.tema),
        h('span', { className: 'fraco' }, `${p.feitos} de ${p.total} módulos · ${p.pct}%`),
        h('progress', { value: p.feitos, max: p.total }));
    });

    return [
      h('section', { className: 'card' },
        h('h2', {}, r.pai ? 'Expandir módulo' : 'Novo mapa'),
        r.pai && h('div', { className: 'aviso' },
          'O mapa criado aqui ficará ligado ao módulo de origem. ',
          h('button', { className: 'link', onclick: () => { dados.rascunho = null; Store.salvar(); render(); } }, 'Cancelar')),
        h('label', { htmlFor: 'tema' }, 'Tema'), tema,
        h('label', { htmlFor: 'objetivo' }, 'Objetivo (opcional)'), objetivo,
        h('div', { className: 'acoes' },
          h('button', { className: 'btn primario', onclick: () => {
            const texto = montar();
            if (texto) copiar(texto, 'Prompt copiado. Cole na IA e traga o JSON.');
          } }, 'Copiar prompt'),
          botaoGerar),
        h('label', { htmlFor: 'json' }, 'Resposta da IA (JSON)'), json,
        erro,
        h('div', { className: 'acoes' },
          h('button', { className: 'btn primario', onclick: () => tentarCriar(json.value) }, 'Criar mapa'),
          escolherArquivo('Abrir arquivo .json', tentarCriar))),
      h('section', {},
        h('h2', {}, 'Meus mapas'),
        lista.length ? lista : h('p', { className: 'fraco' }, 'Nenhum mapa ainda.')),
    ];
  }

  // ---------- tela do mapa ----------
  function marcar(registro, id, status) {
    if (status) registro.progresso[id] = status;
    else delete registro.progresso[id];
    Store.salvar();
    render();
  }

  function expandir(registro, modulo) {
    if (dados.rascunho?.tema && !confirm('Há um mapa em preenchimento. Substituir?')) return;
    dados.rascunho = {
      tema: `${modulo.titulo} (parte de ${registro.mapa.tema})`,
      objetivo: registro.mapa.objetivo,
      modulosAnteriores: Mapa.modulos(registro.mapa).filter((m) => m.id !== modulo.id).map((m) => m.titulo),
      pai: { mapaId: registro.id, moduloId: modulo.id },
      json: '',
    };
    Store.salvar();
    location.hash = '#/';
  }

  function cardModulo(registro, m, titulos, ehProximo) {
    const status = registro.progresso[m.id];
    const chave = `${registro.id}:${m.id}`;
    const faltam = m.pre_requisitos.filter((p) => !registro.progresso[p]);
    const filho = dados.mapas.find((r) => r.pai?.mapaId === registro.id && r.pai.moduloId === m.id);
    const rotulo = { sabia: 'Já sabia', concluido: 'Concluído' }[status] || (ehProximo ? 'Próximo' : '');

    return h('details', {
      id: `mod-${m.id}`,
      className: `card modulo ${status ? 'feito' : ''} ${ehProximo ? 'proximo' : ''}`,
      open: abertos.has(chave),
      ontoggle: (e) => { if (e.target.open) abertos.add(chave); else abertos.delete(chave); },
    },
      h('summary', {},
        h('span', { className: 'titulo' }, m.titulo),
        rotulo && h('span', { className: 'selo destaque' }, rotulo),
        h('span', { className: 'selos' },
          h('span', { className: 'selo' }, { basico: 'básico', intermediario: 'intermediário', avancado: 'avançado' }[m.nivel]),
          h('span', { className: 'selo' }, { teoria: 'teoria', pratica: 'prática', revisao: 'revisão' }[m.tipo]),
          h('span', { className: `selo prio-${m.prioridade}` }, `prioridade ${m.prioridade === 'media' ? 'média' : m.prioridade}`))),
      m.descricao && h('p', {}, m.descricao),
      m.topicos.length > 0 && h('ul', {}, m.topicos.map((t) => h('li', {}, t))),
      faltam.length > 0 && h('p', { className: 'fraco' }, `Antes deste: ${faltam.map((p) => titulos[p]).join(', ')}`),
      m.teste_de_dominio.length > 0 && h('div', { className: 'teste' },
        h('strong', {}, 'Teste de domínio'),
        h('ol', {}, m.teste_de_dominio.map((t) => h('li', {}, t)))),
      h('div', { className: 'acoes' },
        status
          ? h('button', { className: 'btn', onclick: () => marcar(registro, m.id, null) }, 'Desmarcar')
          : [
            h('button', { className: 'btn', onclick: () => marcar(registro, m.id, 'sabia') }, 'Já sei'),
            h('button', { className: 'btn', onclick: () => marcar(registro, m.id, 'concluido') }, 'Concluí'),
          ],
        h('button', { className: 'btn primario', onclick: () => copiar(
          Mapa.montarEnsino(dados.config.promptEnsino ?? PROMPT_ENSINO_PADRAO, registro.mapa, m, dados.config.formato),
          'Módulo copiado para o prompt de ensino.') }, 'Estudar'),
        filho
          ? h('a', { className: 'btn', href: `#/mapa/${filho.id}` }, `Abrir submapa (${Mapa.progresso(filho).pct}%)`)
          : m.expandir && h('button', { className: 'btn', onclick: () => expandir(registro, m) }, 'Expandir')));
  }

  function telaMapa(registro) {
    const { mapa } = registro;
    const p = Mapa.progresso(registro);
    const prox = Mapa.proximo(registro);
    const titulos = Object.fromEntries(Mapa.modulos(mapa).map((m) => [m.id, m.titulo]));
    const pai = registro.pai && buscar(registro.pai.mapaId);
    const avisos = avisosPendentes;
    avisosPendentes = [];

    return [
      pai && h('a', { href: `#/mapa/${pai.id}` }, `← Voltar para ${pai.mapa.tema}`),
      h('section', { className: 'card' },
        h('h2', {}, mapa.tema),
        mapa.objetivo && h('p', {}, mapa.objetivo),
        h('progress', { value: p.feitos, max: p.total }),
        h('p', { className: 'fraco' }, `${p.feitos} de ${p.total} módulos · ${p.pct}%`),
        prox
          ? h('p', {}, 'Próximo passo: ', h('button', { className: 'link', onclick: () => {
            const el = document.getElementById(`mod-${prox.id}`);
            if (!el) return;
            el.open = true;
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          } }, prox.titulo))
          : h('p', {}, 'Mapa concluído.'),
        mapa.premissas.length > 0 && h('details', {},
          h('summary', {}, 'Premissas usadas pela IA'),
          h('ul', {}, mapa.premissas.map((t) => h('li', {}, t)))),
        h('div', { className: 'acoes' },
          h('label', { className: 'check' },
            h('input', { type: 'checkbox', checked: ocultarFeitos,
              onchange: (e) => { ocultarFeitos = e.target.checked; render(); } }),
            'Ocultar concluídos'),
          h('label', { className: 'check' }, 'Aula em',
            h('select', { id: 'formato',
              onchange: (e) => { dados.config.formato = e.target.value; Store.salvar(); } },
              ['PDF', 'EPUB'].map((f) => h('option', { value: f, selected: f === (dados.config.formato || 'PDF') }, f)))),
          h('button', { className: 'btn', onclick: () => baixar(`${slug(mapa.tema)}.json`, mapa) }, 'Exportar JSON'),
          h('button', { className: 'btn perigo', onclick: () => {
            if (!confirm(`Excluir o mapa "${mapa.tema}" e o progresso dele?`)) return;
            dados.mapas = dados.mapas.filter((r) => r.id !== registro.id);
            if (dados.rascunho?.pai?.mapaId === registro.id) dados.rascunho = null;
            Store.salvar();
            location.hash = '#/';
          } }, 'Excluir'))),
      avisos.length > 0 && h('details', { className: 'aviso' },
        h('summary', {}, `O mapa foi criado com ${avisos.length} ajuste(s)`),
        h('ul', {}, avisos.map((a) => h('li', {}, a)))),
      mapa.fases.map((fase, i) => {
        const visiveis = fase.modulos.filter((m) => !ocultarFeitos || !registro.progresso[m.id]);
        return visiveis.length > 0 && h('section', {},
          h('h3', {}, `${i + 1}. ${fase.nome}`),
          fase.objetivo && h('p', { className: 'fraco' }, fase.objetivo),
          visiveis.map((m) => cardModulo(registro, m, titulos, m.id === prox?.id)));
      }),
    ];
  }

  // ---------- configurações ----------
  function telaConfig() {
    const prompt_ = h('textarea', { id: 'prompt', rows: 18, value: promptAtual() });
    const ensino = h('textarea', { id: 'ensino', rows: 8, value: dados.config.promptEnsino ?? PROMPT_ENSINO_PADRAO });
    const chave = h('input', { id: 'chave', type: 'password', autocomplete: 'off', value: Store.lerApiKey() });
    const modelo = h('input', { id: 'modelo', value: dados.config.modelo || MODELO_PADRAO });

    return [
      h('section', { className: 'card' },
        h('h2', {}, 'Prompts'),
        h('label', { htmlFor: 'prompt' }, 'Mapeamento (usa {{tema}}, {{objetivo}}, {{modulos_anteriores}})'), prompt_,
        h('label', { htmlFor: 'ensino' }, 'Ensino (usa {{modulo}} e {{formato}})'), ensino,
        h('h2', {}, 'Gemini (opcional)'),
        h('label', { htmlFor: 'chave' }, 'Chave da API (fica só neste navegador)'), chave,
        h('label', { htmlFor: 'modelo' }, 'Modelo'), modelo,
        h('div', { className: 'acoes' },
          h('button', { className: 'btn primario', onclick: () => {
            if (!prompt_.value.includes('{{tema}}')) { alert('O prompt de mapeamento precisa ter {{tema}}.'); return; }
            // Só grava o que foi alterado, para atualizações do padrão continuarem valendo.
            dados.config.prompt = prompt_.value === PROMPT_PADRAO ? undefined : prompt_.value;
            dados.config.promptEnsino = ensino.value === PROMPT_ENSINO_PADRAO ? undefined : ensino.value;
            dados.config.modelo = modelo.value.trim() === MODELO_PADRAO ? undefined : modelo.value.trim();
            Store.salvarApiKey(chave.value.trim());
            if (Store.salvar()) toast('Configurações salvas.');
          } }, 'Salvar'),
          h('button', { className: 'btn', onclick: () => {
            prompt_.value = PROMPT_PADRAO;
            toast('Prompt padrão restaurado. Clique em Salvar.');
          } }, 'Restaurar prompt de mapeamento'),
          h('button', { className: 'btn', onclick: () => {
            ensino.value = PROMPT_ENSINO_PADRAO;
            toast('Prompt de ensino restaurado. Clique em Salvar.');
          } }, 'Restaurar prompt de ensino'))),
      h('section', { className: 'card' },
        h('h2', {}, 'Backup'),
        h('p', { className: 'fraco' }, 'Inclui mapas, progresso e prompts. A chave da API não vai no arquivo.'),
        h('div', { className: 'acoes' },
          h('button', { className: 'btn', onclick: () => baixar('mapa-estudos-backup.json', Store.exportar()) }, 'Exportar'),
          escolherArquivo('Importar', (conteudo) => {
            const n = Store.importar(JSON.parse(conteudo));
            render();
            toast(`${n} mapa(s) importado(s).`);
          }))),
    ];
  }

  // ---------- rotas ----------
  let rotaAnterior = null;

  function render() {
    const [, tela, id] = location.hash.split('/');
    const registro = tela === 'mapa' && buscar(id);
    const conteudo = registro ? telaMapa(registro) : tela === 'config' ? telaConfig() : telaInicio();
    const posicao = window.scrollY;
    const mesmaRota = rotaAnterior === location.hash;
    raiz.replaceChildren(...conteudo.flat().filter(Boolean));
    window.scrollTo(0, mesmaRota ? posicao : 0);
    rotaAnterior = location.hash;
  }

  window.addEventListener('hashchange', () => {
    geracao?.abort();
    render();
  });
  render();
})();
