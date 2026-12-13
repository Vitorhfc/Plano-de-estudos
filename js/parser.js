const LIMITE_CELULA = 50000; // limite do Google Sheets

// Separa a resposta colada em { numeroDoModulo: { titulo, texto } }
function separarModulos(texto) {
  const cabecalho = /^\s*(?:#{1,6}\s*)?(?:\*\*)?\s*M[ÓO]DULO\s+(\d+)\s*(?:\*\*)?\s*(?:[—–:\-]\s*(.*))?$/i;
  const fim = /^[\s#*\d.]*(verifica[çc][ãa]o de cobertura|continua no m[óo]dulo)/i;
  const modulos = {};
  let atualN = null;

  for (const linha of texto.split(/\r?\n/)) {
    const m = linha.match(cabecalho);
    if (m) {
      atualN = Number(m[1]);
      const titulo = (m[2] || '').replace(/\*/g, '').trim();
      modulos[atualN] = { titulo, linhas: [linha.replace(/[#*]/g, '').trim()] };
    } else if (fim.test(linha)) {
      atualN = null;
    } else if (atualN !== null) {
      modulos[atualN].linhas.push(linha.replace(/\*\*/g, ''));
    }
  }
  for (const mod of Object.values(modulos)) {
    mod.texto = mod.linhas.join('\n').trim();
    delete mod.linhas;
  }
  return modulos;
}

// Monta os campos da planilha. "existente" é a matéria já salva (ou undefined).
function montarDados(materia, modulos, existente) {
  const dados = { [CAMPOS.materia]: existente ? existente[CAMPOS.materia] : materia };
  for (const [n, mod] of Object.entries(modulos)) dados[CAMPOS.modulos[n - 1]] = mod.texto;

  // Junta módulos já salvos com os novos (respostas em várias partes)
  const todos = CAMPOS.modulos.map(c => String(dados[c] ?? existente?.[c] ?? '')).filter(t => t.trim());

  dados[CAMPOS.topicos] = todos
    .map(t => t.split('\n')[0].replace(/^M[ÓO]DULO\s+/i, '').replace(/^(\d+)\s*[—–:\-]\s*/, '$1. '))
    .join('\n');

  const primeiro = todos[0]?.split('\n').find(l => /Pré-requisito/i.test(l));
  if (!existente?.[CAMPOS.proximo] && primeiro) {
    dados[CAMPOS.proximo] = primeiro.split(/\s*[—–|(\-]?\s*Pré-requisito/i)[0].replace(/^\s*[-•]\s*/, '').trim();
  }

  const onde = new Set([...todos.join('\n').matchAll(/Onde cai:\s*(ENEM|Concurso|Ambos)/gi)]
    .map(m => m[1].toLowerCase()));
  if (onde.size) {
    dados['Prova'] = onde.size === 1 && onde.has('enem') ? 'ENEM'
      : onde.size === 1 && onde.has('concurso') ? 'Concurso' : 'Ambos';
  }
  if (!existente) Object.assign(dados, { 'Prioridade': 'Média', 'Status': 'Não iniciado' });
  return dados;
}
