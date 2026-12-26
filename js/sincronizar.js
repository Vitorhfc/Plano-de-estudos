/* Integração com Google Sheets e Drive via Apps Script. */
(function () {
  'use strict';
  const el = App.el;
  const CHAVE = 'planoEstudos:sync';
  const URL_PADRAO = 'https://script.google.com/macros/s/AKfycbx4xly7Jy4goo_4XLbU8tYvSG1Zq4I6xbrIRqvAqX3CLx6Cz90PFjciSK3wALraaowikw/exec';
  const PEDIDO_JSON = '\n\nDEPOIS DA RESPOSTA\nRepita as mesmas fontes em um único bloco de código json, sem inventar dados (use "" no que não souber): {"itens":[{"categoria":"","titulo":"","autor":"","link":"","nivel":"","idioma":"","pago":false,"por_que":""}]}';
  let url, token, modal;

  const valor = (id) => document.getElementById(id)?.value || '';

  async function chamar(acao, dados) {
    if (!url.value.trim() || !token.value.trim()) {
      if (!modal.open) modal.showModal();
      throw new Error('Informe a URL e o token.');
    }
    let corpo;
    try {
      // sem Content-Type: evita o preflight, que o Apps Script não responde
      const r = await fetch(url.value.trim(), { method: 'POST', body: JSON.stringify({ token: token.value.trim(), acao, dados }) });
      corpo = await r.json();
    } catch (e) { throw new Error('Sem resposta do Apps Script. Confira a URL e a implantação.'); }
    if (!corpo.ok) throw new Error(corpo.erro);
    return corpo.resultado;
  }

  function botao(text, tarefa) {
    return el('button', { class: 'botao', type: 'button', text, onclick: async (e) => {
      const b = e.currentTarget;
      b.disabled = true;
      App.aviso('Enviando…');
      try { App.aviso(await tarefa()); }
      catch (erro) { App.aviso(erro.message); }
      b.disabled = false;
    } });
  }

  async function enviarMapas() {
    const { mapas } = App.dados.ler();
    if (!mapas.length) throw new Error('Não há mapas para enviar.');
    for (const item of mapas) await chamar('salvarMapa', item);
    return `${mapas.length} mapa(s) enviado(s).`;
  }

  async function buscarMapas() {
    const remotos = await chamar('listarMapas');
    const dados = App.dados.ler();
    const novos = remotos.filter((r) => !dados.mapas.some((m) => m.id === r.id))
      .map((r) => ({ ...r, mapa: App.mapaDados.validar(r.mapa).mapa }));
    dados.mapas.push(...novos);
    if (!App.dados.salvar(dados)) throw new Error('Não foi possível salvar neste navegador.');
    App.mapasSalvos.desenhar();
    App.rotas.atualizar();
    return `${novos.length} mapa(s) novo(s) da planilha.`;
  }

  const base64 = (arquivo) => new Promise((ok, falha) => {
    const leitor = new FileReader();
    leitor.onload = () => ok(leitor.result.split(',')[1]);
    leitor.onerror = () => falha(new Error('Não consegui ler ' + arquivo.name));
    leitor.readAsDataURL(arquivo);
  });

  async function enviarArquivos(entrada) {
    const mapaId = valor('conteudo-mapa'), moduloId = valor('conteudo-modulo');
    const item = App.dados.ler().mapas.find((m) => m.id === mapaId);
    const arquivos = [...entrada.files];
    if (!item || !moduloId) throw new Error('Escolha o mapa e o módulo.');
    if (!arquivos.length) throw new Error('Escolha os arquivos.');
    await chamar('salvarMapa', item); // o script exige o mapa na planilha
    for (const [i, a] of arquivos.entries()) {
      await chamar('salvarArquivo', { mapa_id: mapaId, modulo_id: moduloId, parte: i + 1, nome: a.name, base64: await base64(a) });
    }
    entrada.value = '';
    return `${arquivos.length} arquivo(s) no Drive.`;
  }

  async function salvarReferencias(area) {
    const bloco = area.value.match(/```json\s*([\s\S]*?)```/i);
    const { itens } = App.mapaDados.extrair(bloco ? bloco[1] : area.value);
    if (!Array.isArray(itens) || !itens.length) throw new Error('O JSON precisa da lista "itens".');
    const origem = document.querySelector('input[name="origem"]:checked')?.value || 'tema';
    const mapaId = origem === 'tema' ? '' : valor('ref-mapa');
    const moduloId = origem === 'modulo' ? valor('ref-modulo') : '';
    const item = App.dados.ler().mapas.find((m) => m.id === mapaId);
    const assunto = origem === 'tema' ? valor('ref-tema') : item?.mapa.tema;
    const { salvas } = await chamar('salvarReferencias', { mapa_id: mapaId, modulo_id: moduloId, assunto, itens });
    area.value = '';
    return `${salvas} referência(s) salva(s).`;
  }

  function lerConfig() {
    try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (e) { return {}; }
  }
  function guardar() {
    try { localStorage.setItem(CHAVE, JSON.stringify({ url: url.value, token: token.value })); }
    catch (e) { App.aviso('Não foi possível guardar a configuração.'); }
  }
  const campo = (id, rotulo, controle) => {
    controle.id = id;
    return el('div', { class: 'campo' }, el('label', { for: id, text: rotulo }), controle);
  };

  function montar() {
    // acrescenta o pedido de JSON sem alterar o texto original do template
    App.templates.referencias.base += PEDIDO_JSON;
    const config = lerConfig();
    url = el('input', { type: 'url', value: config.url || URL_PADRAO, oninput: guardar });
    token = el('input', { type: 'password', value: config.token || '', autocomplete: 'off', oninput: guardar });
    const arquivos = el('input', { type: 'file', multiple: true, accept: '.pdf,.epub,.md' });
    const refs = el('textarea', {});
    modal = el('dialog', { class: 'modal', 'aria-labelledby': 'config-titulo' },
      el('h2', { id: 'config-titulo', text: 'Google Sheets e Drive' }),
      campo('sync-url', 'URL do Apps Script', url), campo('sync-token', 'Token', token),
      el('div', { class: 'acoes' }, botao('Enviar mapas', enviarMapas), botao('Buscar mapas', buscarMapas),
        el('button', { class: 'botao botao-secundario', type: 'button', text: 'Fechar', onclick: () => modal.close() })));
    document.body.append(modal);
    document.querySelector('.barra nav').append(
      el('button', { class: 'botao-config', type: 'button', text: 'Configurações', onclick: () => modal.showModal() }));
    // ações de cada tela ficam na própria tela
    const bloco = (tela, titulo, ...filhos) => document.querySelector(`[data-tela="${tela}"]`)
      .append(el('div', { class: 'extra' }, el('div', { class: 'bloco' }, el('h2', { text: titulo }), ...filhos)));
    bloco('conteudo', 'Enviar para o Drive', campo('sync-arquivos', 'Aulas do módulo escolhido (PDF, EPUB, MD)', arquivos),
      botao('Enviar arquivos', () => enviarArquivos(arquivos)));
    bloco('referencias', 'Salvar na planilha', campo('sync-refs', 'Cole a resposta da IA com o JSON', refs),
      botao('Salvar referências', () => salvarReferencias(refs)));
  }

  App.sync = { chamar };
  document.addEventListener('DOMContentLoaded', montar);
})();
