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

  const data = (r) => new Date(r.atualizadoEm || r.criadoEm).toLocaleDateString('pt-BR');
  const link = (href, texto, classe = 'btn') => h('a', { href, className: classe }, texto);
  const barra = (p) => h('div', { className: 'progresso' },
    h('progress', { value: p.feitos, max: p.total, 'aria-label': 'Progresso' }),
    h('span', { className: 'fraco' }, `${p.feitos} de ${p.total} módulos (${p.pct}%)`));
  const etapas = (nomes, atual) => h('ol', { className: 'etapas' },
    nomes.map((n, i) => h('li', { className: i < atual ? 'ok' : '', 'aria-current': i === atual ? 'step' : 'false' }, n)));

  const linhaEstudo = (reg) => h('a', { className: 'linha', href: `#/mapa/${reg.id}/plano` },
    h('span', {}, h('strong', {}, reg.mapa.tema),
      h('span', { className: 'fraco' }, `${reg.mapa.objetivo || 'Dominar o tema'}. Última atividade em ${data(reg)}`)),
    barra(Mapa.progresso(reg)));

  function telaInicio(soLista) {
    const lista = [...dados.mapas].sort((a, b) => (b.atualizadoEm || b.criadoEm).localeCompare(a.atualizadoEm || a.criadoEm));
    const atual = lista.find((r) => Mapa.proximo(r));
    const prox = atual && Mapa.proximo(atual);
    return [
      h('div', { className: 'topo' }, h('h1', {}, soLista ? 'Meus estudos' : 'Seu atlas de estudos'), link('#/novo', 'Criar estudo', 'btn primario')),
      !soLista && atual && h('section', { className: 'destaque-bloco' },
        h('p', {}, `Continue em ${atual.mapa.tema}`),
        h('h2', {}, prox.titulo),
        barra(Mapa.progresso(atual)),
        link(`#/mapa/${atual.id}/conteudos/${prox.id}`, 'Estudar este módulo', 'btn primario')),
      lista.length
        ? h('section', {}, !soLista && h('h2', {}, 'Estudos recentes'), (soLista ? lista : lista.slice(0, 5)).map(linhaEstudo))
        : h('p', { className: 'vazio' }, 'Nenhum estudo ainda. Crie o primeiro para desenhar o seu mapa.'),
    ];
  }

  function telaNovo() {
    const r = dados.rascunho || { tema: '', objetivo: '', modulosAnteriores: [], pai: null, json: '' };
    const guardar = () => { dados.rascunho = r; Store.salvar(); };
    const passos = h('div');
    const previa = h('div', { 'aria-live': 'polite' });
    const erro = h('p', { className: 'erro', role: 'alert' });
    const marcarPasso = (i) => passos.replaceChildren(etapas(['Configurar', 'Gerar prompt', 'Enviar à IA', 'Colar resposta', 'Revisar e importar'], i));
    const campo = (id, props, tag = 'input') => h(tag, { id, value: r[id] || '', ...props,
      oninput: (e) => { r[id] = e.target.value; guardar(); previa.replaceChildren(); verPrompt(); } });
    const tema = campo('tema', { placeholder: 'Ex.: violão, equação do 3º grau, russo' });
    const objetivo = campo('objetivo', { placeholder: 'Ex.: ENEM, tocar em roda de amigos' });
    const json = campo('json', { rows: 8, placeholder: '{ "tema": "...", "fases": [ ... ] }' }, 'textarea');
    const saida = h('pre', { className: 'prompt' });
    function verPrompt() {
      saida.textContent = r.tema.trim() ? Mapa.montarPrompt(promptAtual(), r) : 'Informe o tema para montar o prompt.';
    }
    const montar = () => {
      if (!r.tema.trim()) { erro.textContent = 'Informe o tema.'; tema.focus(); return null; }
      erro.textContent = '';
      return Mapa.montarPrompt(promptAtual(), r);
    };
    const revisar = (conteudo) => {
      try {
        const { mapa, avisos } = Mapa.normalizar(Mapa.extrairJson(conteudo));
        erro.textContent = '';
        marcarPasso(4);
        previa.replaceChildren(h('div', { className: 'previa' },
          h('h2', {}, mapa.tema),
          h('p', {}, `${mapa.fases.length} fases e ${Mapa.modulos(mapa).length} módulos`),
          h('ol', {}, mapa.fases.map((f) => h('li', {}, `${f.nome}: ${f.modulos.map((m) => m.titulo).join(', ')}`))),
          avisos.length > 0 && h('ul', { className: 'aviso' }, avisos.map((a) => h('li', {}, a))),
          h('button', { className: 'btn primario', onclick: () => { criarMapa(conteudo); toast('Mapa importado.'); } }, 'Importar mapa')));
      } catch (e) { erro.textContent = e.message; }
    };
    const receber = (texto) => { r.json = json.value = texto; guardar(); revisar(texto); };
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
        const resposta = await gerarComGemini({ prompt: texto, chave, modelo: dados.config.modelo || MODELO_PADRAO, signal });
        if (!signal.aborted) receber(resposta);
      } catch (e) {
        if (e.name !== 'AbortError') erro.textContent = e.message;
      } finally {
        geracao = null;
        botaoGerar.textContent = 'Gerar com Gemini';
      }
    } }, 'Gerar com Gemini');
    marcarPasso(r.json ? 3 : 0);
    verPrompt();
    return [
      h('h1', {}, r.pai ? 'Expandir módulo' : 'Criar estudo'), passos,
      r.pai && h('p', { className: 'aviso' }, 'O novo mapa ficará ligado ao módulo de origem. ',
        h('button', { className: 'link', onclick: () => { dados.rascunho = null; Store.salvar(); render(); } }, 'Cancelar')),
      h('section', { className: 'painel' },
        h('label', { htmlFor: 'tema' }, 'Tema'), tema,
        h('label', { htmlFor: 'objetivo' }, 'Objetivo (opcional)'), objetivo,
        h('details', {}, h('summary', {}, 'Ver o prompt'), saida),
        h('div', { className: 'acoes' },
          h('button', { className: 'btn primario', onclick: () => {
            const texto = montar();
            if (texto) { marcarPasso(2); copiar(texto, 'Prompt copiado. Cole na IA e traga o JSON.'); }
          } }, 'Copiar prompt'), botaoGerar)),
      h('section', { className: 'painel' },
        h('label', { htmlFor: 'json' }, 'Resposta da IA (JSON)'), json, erro,
        h('div', { className: 'acoes' },
          h('button', { className: 'btn primario', onclick: () => revisar(json.value) }, 'Revisar resposta'),
          escolherArquivo('Abrir arquivo .json', receber)),
        previa),
    ];
  }

  // ---------- tela do mapa ----------
  function marcar(registro, id, status) {
    if (status) registro.progresso[id] = status;
    else delete registro.progresso[id];
    registro.atualizadoEm = new Date().toISOString();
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
    location.hash = '#/novo';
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
        link(`#/mapa/${registro.id}/conteudos/${m.id}`, 'Estudar', 'btn primario'),
        filho
          ? h('a', { className: 'btn', href: `#/mapa/${filho.id}` }, `Abrir submapa (${Mapa.progresso(filho).pct}%)`)
          : m.expandir && h('button', { className: 'btn', onclick: () => expandir(registro, m) }, 'Expandir')));
  }

  const estado = (reg, m) => reg.conteudos?.[m.id] ? 'Conteúdo disponível'
    : reg.rascunhos?.[m.id] ? 'Aguardando revisão' : 'Sem conteúdo';
  const situacao = (reg, m, prox) => reg.progresso[m.id] ? 'feito'
    : m.id === prox?.id ? 'proximo' : m.pre_requisitos.every((p) => reg.progresso[p]) ? 'livre' : 'futuro';
  const NOMES = { feito: 'Concluído', proximo: 'Próximo', livre: 'Disponível', futuro: 'Depois' };

  // Markdown simples, montado com h() para não interpretar HTML vindo da IA.
  function leitura(texto) {
    const saida = [];
    let codigo = null;
    let lista = null;
    const limpo = (t) => t.replace(/\*\*|`/g, '');
    for (const linha of texto.split('\n')) {
      if (linha.startsWith('```')) {
        if (codigo) { saida.push(h('pre', {}, codigo.join('\n'))); codigo = null; } else codigo = [];
        lista = null;
        continue;
      }
      if (codigo) { codigo.push(linha); continue; }
      const item = linha.match(/^\s*(?:[-*]|\d+\.)\s+(.*)/);
      if (item) {
        if (!lista) saida.push(lista = h(/^\s*\d/.test(linha) ? 'ol' : 'ul'));
        lista.append(h('li', {}, limpo(item[1])));
        continue;
      }
      lista = null;
      const titulo = linha.match(/^(#{1,4})\s+(.*)/);
      if (titulo) saida.push(h(titulo[1].length < 3 ? 'h2' : 'h3', {}, limpo(titulo[2])));
      else if (linha.trim()) saida.push(h('p', {}, limpo(linha)));
    }
    if (codigo) saida.push(h('pre', {}, codigo.join('\n')));
    return h('article', { className: 'leitura' }, saida);
  }

  function telaModulo(registro, m) {
    const salvo = registro.conteudos?.[m.id];
    const erro = h('p', { className: 'erro', role: 'alert' });
    const previa = h('div', { 'aria-live': 'polite' });
    const formato = dados.config.formato || 'PDF';
    let prompt_ = Mapa.montarEnsino(dados.config.promptEnsino ?? PROMPT_ENSINO_PADRAO, registro.mapa, m, formato === 'Texto' ? 'Markdown' : formato);
    if (formato === 'Texto') prompt_ += '\n\nIMPORTANTE: em vez de arquivo, responda com a aula completa em Markdown, no próprio chat.';
    const resposta = h('textarea', { id: 'resposta', rows: 10, value: registro.rascunhos?.[m.id] ?? salvo ?? '',
      oninput: (e) => { (registro.rascunhos ||= {})[m.id] = e.target.value; Store.salvar(); previa.replaceChildren(); } });
    const revisar = () => {
      const texto = resposta.value.trim();
      erro.textContent = texto ? '' : 'Cole a resposta da IA antes de revisar.';
      if (!texto) return;
      previa.replaceChildren(h('div', { className: 'previa' }, leitura(texto),
        h('button', { className: 'btn primario', onclick: () => {
          (registro.conteudos ||= {})[m.id] = texto;
          delete registro.rascunhos?.[m.id];
          registro.atualizadoEm = new Date().toISOString();
          if (Store.salvar()) toast('Conteúdo salvo no módulo.');
          render();
        } }, 'Salvar no módulo')));
    };
    const fluxo = h('details', { className: 'painel', open: !salvo },
      h('summary', {}, salvo ? 'Substituir o conteúdo' : 'Produzir o conteúdo com IA'),
      h('label', { htmlFor: 'formato' }, 'Formato da aula'),
      h('select', { id: 'formato', onchange: (e) => { dados.config.formato = e.target.value; Store.salvar(); render(); } },
        [['Texto', 'Texto, para ler aqui'], ['PDF', 'PDF'], ['EPUB', 'EPUB']].map(([v, n]) => h('option', { value: v, selected: v === formato }, n))),
      h('pre', { className: 'prompt' }, prompt_),
      h('button', { className: 'btn primario', onclick: () => copiar(prompt_, 'Prompt copiado. Cole na IA.') }, 'Copiar prompt'),
      formato === 'Texto'
        ? [h('label', { htmlFor: 'resposta' }, 'Resposta da IA'), resposta, erro,
          h('button', { className: 'btn', onclick: revisar }, 'Revisar resposta'), previa]
        : h('p', { className: 'fraco' }, 'PDF e EPUB são baixados direto na IA. Para guardar a aula aqui, escolha Texto.'));
    return [
      link(`#/mapa/${registro.id}/conteudos`, 'Voltar aos conteúdos', 'voltar'),
      h('h1', {}, m.titulo),
      h('p', { className: 'fraco' }, `${registro.mapa.tema}. Módulo ${Mapa.modulos(registro.mapa).indexOf(m) + 1} de ${Mapa.modulos(registro.mapa).length}. ${estado(registro, m)}.`),
      m.descricao && h('p', {}, m.descricao),
      h('div', { className: 'acoes' }, registro.progresso[m.id]
        ? h('button', { className: 'btn', onclick: () => marcar(registro, m.id, null) }, 'Desmarcar')
        : h('button', { className: 'btn', onclick: () => marcar(registro, m.id, 'concluido') }, 'Concluir módulo')),
      salvo && leitura(salvo), fluxo,
    ];
  }

  function telaMapa(registro, aba = 'mapa', modId) {
    const { mapa } = registro;
    const todos = Mapa.modulos(mapa);
    const escolhido = todos.find((m) => m.id === modId);
    if (escolhido) return telaModulo(registro, escolhido);
    const prox = Mapa.proximo(registro);
    const titulos = Object.fromEntries(todos.map((m) => [m.id, m.titulo]));
    const pai = registro.pai && buscar(registro.pai.mapaId);
    const avisos = avisosPendentes;
    avisosPendentes = [];
    const nomeFase = (f, i) => [h('h2', {}, `${i + 1}. ${f.nome}`), f.objetivo && h('p', { className: 'fraco' }, f.objetivo)];
    const item = (m) => h('li', { className: situacao(registro, m, prox) },
      h('a', { href: `#/mapa/${registro.id}/conteudos/${m.id}` },
        h('strong', {}, m.titulo),
        h('span', { className: 'fraco' }, `${NOMES[situacao(registro, m, prox)]}. ${estado(registro, m)}`)));

    const visoes = {
      mapa: () => [
        h('label', { className: 'check' },
          h('input', { type: 'checkbox', checked: ocultarFeitos, onchange: (e) => { ocultarFeitos = e.target.checked; render(); } }),
          'Ocultar concluídos'),
        mapa.fases.map((f, i) => h('details', { className: 'fase', open: true },
          h('summary', {}, nomeFase(f, i)),
          h('div', { className: 'ramos' }, f.modulos.filter((m) => !ocultarFeitos || !registro.progresso[m.id])
            .map((m) => cardModulo(registro, m, titulos, m.id === prox?.id))))),
      ],
      plano: () => [
        prox ? h('section', { className: 'destaque-bloco' }, h('p', {}, 'Estude agora'), h('h2', {}, prox.titulo),
          link(`#/mapa/${registro.id}/conteudos/${prox.id}`, 'Abrir módulo', 'btn primario'))
          : h('p', { className: 'vazio' }, 'Você concluiu todos os módulos.'),
        mapa.fases.map((f, i) => h('section', {}, nomeFase(f, i), h('ol', { className: 'trilha' }, f.modulos.map(item)))),
      ],
      conteudos: () => [
        h('p', { className: 'fraco' }, `${todos.filter((m) => registro.conteudos?.[m.id]).length} de ${todos.length} módulos com conteúdo salvo.`),
        h('ul', { className: 'indice' }, todos.map(item)),
      ],
    };

    return [
      pai && link(`#/mapa/${pai.id}`, `Voltar para ${pai.mapa.tema}`, 'voltar'),
      h('div', { className: 'topo' }, h('h1', {}, mapa.tema),
        h('div', { className: 'acoes' },
          h('button', { className: 'btn', onclick: () => baixar(`${slug(mapa.tema)}.json`, mapa) }, 'Exportar JSON'),
          h('button', { className: 'btn perigo', onclick: () => {
            if (!confirm(`Excluir o mapa "${mapa.tema}" e o progresso dele?`)) return;
            dados.mapas = dados.mapas.filter((r) => r.id !== registro.id);
            if (dados.rascunho?.pai?.mapaId === registro.id) dados.rascunho = null;
            Store.salvar();
            location.hash = '#/';
          } }, 'Excluir'))),
      mapa.objetivo && h('p', {}, mapa.objetivo),
      barra(Mapa.progresso(registro)),
      mapa.premissas.length > 0 && h('details', {}, h('summary', {}, 'Premissas usadas pela IA'), h('ul', {}, mapa.premissas.map((t) => h('li', {}, t)))),
      avisos.length > 0 && h('details', { className: 'aviso' }, h('summary', {}, `Criado com ${avisos.length} ajuste(s)`), h('ul', {}, avisos.map((a) => h('li', {}, a)))),
      h('nav', { className: 'abas', 'aria-label': 'Áreas do estudo' },
        [['mapa', 'Mapa'], ['plano', 'Planejamento'], ['conteudos', 'Conteúdos']].map(([k, n]) =>
          h('a', { href: `#/mapa/${registro.id}/${k}`, 'aria-current': k === aba ? 'page' : 'false' }, n))),
      (visoes[aba] || visoes.mapa)(),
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
    const [, tela, id, aba, modId] = location.hash.split('/');
    const registro = tela === 'mapa' && buscar(id);
    const conteudo = registro ? telaMapa(registro, aba, modId) : tela === 'config' ? telaConfig()
      : tela === 'novo' ? telaNovo() : telaInicio(tela === 'estudos');
    const secao = registro || tela === 'estudos' ? '#/estudos' : `#/${tela || ''}`;
    document.querySelectorAll('header nav a').forEach((a) => a.setAttribute('aria-current', a.getAttribute('href') === secao ? 'page' : 'false'));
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
