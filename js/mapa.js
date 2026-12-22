// Regras do mapa: preencher o prompt, ler o JSON da IA, validar e calcular progresso.
const Mapa = (() => {
  const NIVEIS = ['basico', 'intermediario', 'avancado'];
  const TIPOS = ['teoria', 'pratica', 'revisao'];
  const PRIORIDADES = ['alta', 'media', 'baixa'];

  function montarPrompt(modelo, { tema = '', objetivo = '', modulosAnteriores = [] }) {
    const valores = {
      tema: tema.trim(),
      objetivo: objetivo.trim(),
      modulos_anteriores: modulosAnteriores.join('; '),
    };
    // Substituição em uma passada: o que o usuário digitar não é reprocessado.
    return modelo.replace(/\{\{(tema|objetivo|modulos_anteriores)\}\}/g, (_, chave) => valores[chave]);
  }

  function montarEnsino(modelo, mapa, modulo, formato = 'PDF') {
    const dados = JSON.stringify({ tema: mapa.tema, objetivo: mapa.objetivo, modulo }, null, 2);
    if (!modelo.trim()) return dados;
    const base = modelo.includes('{{modulo}}') ? modelo : `${modelo.trim()}\n\n{{modulo}}`;
    const valores = { modulo: dados, formato };
    return base.replace(/\{\{(modulo|formato)\}\}/g, (_, chave) => valores[chave]);
  }

  function extrairJson(texto) {
    const inicio = texto.indexOf('{');
    const fim = texto.lastIndexOf('}');
    if (inicio < 0) throw new Error('Não encontrei um JSON no texto.');
    if (fim <= inicio) throw new Error('JSON inválido: a resposta parece ter sido cortada.');
    try {
      return JSON.parse(texto.slice(inicio, fim + 1));
    } catch (erro) {
      throw new Error(`JSON inválido (a resposta pode ter sido cortada): ${erro.message}`);
    }
  }

  const texto = (v) => (typeof v === 'string' ? v.trim() : '');
  const lista = (v) => (Array.isArray(v) ? v : v ? [v] : []).map(String).map((s) => s.trim()).filter(Boolean);
  const semAcento = (v) => texto(v).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  // Devolve { mapa, avisos }. Lança Error quando o mapa não pode ser usado.
  function normalizar(bruto) {
    if (!bruto || !Array.isArray(bruto.fases)) throw new Error('O JSON não tem a lista "fases".');
    const premissas = lista(bruto.premissas);
    if (!bruto.fases.length) {
      throw new Error(`A IA não gerou o mapa. ${premissas.join(' ') || 'Revise o tema.'}`);
    }
    if (!texto(bruto.tema)) throw new Error('O JSON não tem o campo "tema".');

    const avisos = [];
    const vistos = new Set();

    const opcao = (valor, opcoes, padrao, campo, id) => {
      const limpo = semAcento(valor);
      if (opcoes.includes(limpo)) return limpo;
      avisos.push(`${id}: "${campo}" inválido, usei "${padrao}".`);
      return padrao;
    };

    const fases = bruto.fases.map((fase, i) => {
      if (!fase || !Array.isArray(fase.modulos) || !fase.modulos.length) {
        throw new Error(`A fase ${i + 1} não tem módulos.`);
      }
      const modulos = fase.modulos.map((m) => {
        const id = texto(m && m.id);
        const titulo = texto(m && m.titulo);
        if (!id || !titulo) throw new Error(`Há um módulo sem "id" ou "titulo" na fase ${i + 1}.`);
        if (vistos.has(id)) throw new Error(`O id "${id}" está repetido.`);

        const pedidos = lista(m.pre_requisitos);
        const pre = pedidos.filter((p) => vistos.has(p));
        if (pre.length < pedidos.length) {
          avisos.push(`${id}: removi pré-requisito que não existe antes dele.`);
        }
        vistos.add(id);

        const testes = lista(m.teste_de_dominio);
        if (!testes.length) avisos.push(`${id}: veio sem teste de domínio.`);

        return {
          id,
          titulo,
          descricao: texto(m.descricao),
          topicos: lista(m.topicos),
          pre_requisitos: pre,
          nivel: opcao(m.nivel, NIVEIS, 'basico', 'nivel', id),
          tipo: opcao(m.tipo, TIPOS, 'teoria', 'tipo', id),
          prioridade: opcao(m.prioridade, PRIORIDADES, 'media', 'prioridade', id),
          teste_de_dominio: testes,
          expandir: m.expandir === true,
        };
      });
      return {
        id: texto(fase.id) || `f${String(i + 1).padStart(2, '0')}`,
        nome: texto(fase.nome) || `Fase ${i + 1}`,
        objetivo: texto(fase.objetivo),
        modulos,
      };
    });

    if (vistos.size > 60) avisos.push(`O mapa veio com ${vistos.size} módulos (o limite pedido era 60).`);

    return {
      mapa: { tema: texto(bruto.tema), objetivo: texto(bruto.objetivo), premissas, fases },
      avisos,
    };
  }

  const modulos = (mapa) => mapa.fases.flatMap((f) => f.modulos);

  function progresso(registro) {
    const todos = modulos(registro.mapa);
    const feitos = todos.filter((m) => registro.progresso[m.id]).length;
    return { feitos, total: todos.length, pct: Math.round((feitos / todos.length) * 100) };
  }

  // Primeiro módulo pendente cujos pré-requisitos já foram vencidos.
  function proximo(registro) {
    return modulos(registro.mapa).find(
      (m) => !registro.progresso[m.id] && m.pre_requisitos.every((p) => registro.progresso[p]),
    );
  }

  return { montarPrompt, montarEnsino, extrairJson, normalizar, modulos, progresso, proximo };
})();
