/* Leitura e validação do JSON de mapa. Sem DOM. */
(function () {
  'use strict';
  const simples = (v) => String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
  const texto = (v) => (typeof v === 'string' || typeof v === 'number' ? String(v).trim() : '');
  const lista = (v) => (Array.isArray(v) ? v : v ? [v] : []).map(texto).filter(Boolean);

  function extrair(bruto) {
    const ini = bruto.indexOf('{'), fim = bruto.lastIndexOf('}');
    try { return JSON.parse(bruto.slice(ini, fim + 1)); }
    catch (e) { throw new Error('Não consegui ler o JSON. A resposta pode ter sido cortada: confira o final ou peça à IA para enviar de novo.'); }
  }

  function validar(obj) {
    const ajustes = [], ids = new Set();
    const premissas = lista(obj?.premissas);
    if (Array.isArray(obj?.fases) && !obj.fases.length) throw new Error('O mapa veio sem fases. ' + premissas.join(' '));
    if (!texto(obj?.tema) || !Array.isArray(obj.fases)) throw new Error('O JSON precisa de "tema" e "fases".');

    const escolher = (valor, opcoes, padrao, campo, id) => {
      const v = simples(valor);
      if (opcoes.includes(v)) return v;
      ajustes.push(`${id}: ${campo} inválido, usei "${padrao}".`);
      return padrao;
    };

    const fases = obj.fases.map((f, i) => {
      if (!Array.isArray(f?.modulos) || !f.modulos.length) throw new Error(`A fase ${i + 1} está sem módulos.`);
      return {
        id: texto(f.id) || `f${String(i + 1).padStart(2, '0')}`,
        nome: texto(f.nome) || `Fase ${i + 1}`,
        objetivo: texto(f.objetivo),
        modulos: f.modulos.map((m) => {
          const id = texto(m?.id), titulo = texto(m?.titulo);
          if (!id || !titulo) throw new Error(`Há um módulo sem "id" ou "titulo" na fase ${i + 1}.`);
          if (ids.has(id)) throw new Error(`O id "${id}" está repetido.`);
          const pedidos = lista(m.pre_requisitos);
          const pre = pedidos.filter((p) => ids.has(p));
          if (pre.length < pedidos.length) ajustes.push(`${id}: removi pré-requisito que não é de módulo anterior.`);
          ids.add(id);
          return {
            id, titulo, descricao: texto(m.descricao), topicos: lista(m.topicos), pre_requisitos: pre,
            nivel: escolher(m.nivel, ['basico', 'intermediario', 'avancado'], 'basico', 'nível', id),
            tipo: escolher(m.tipo, ['teoria', 'pratica', 'revisao'], 'teoria', 'tipo', id),
            prioridade: escolher(m.prioridade, ['alta', 'media', 'baixa'], 'media', 'prioridade', id),
            teste_de_dominio: lista(m.teste_de_dominio),
            expandir: m.expandir === true
          };
        })
      };
    });
    return { mapa: { tema: texto(obj.tema), objetivo: texto(obj.objetivo), premissas, fases }, ajustes };
  }

  const novoId = () => 'mapa-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  App.mapaDados = { extrair, validar, novoId, ler: (bruto) => validar(extrair(bruto)) };
})();
