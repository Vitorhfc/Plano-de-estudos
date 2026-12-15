const form = $('formImportar');
const msg = (texto, tipo = '') => {
  $('msgImportar').textContent = texto;
  $('msgImportar').dataset.tipo = tipo;
};

$('btnImportar').onclick = () => {
  form.reset();
  msg('');
  $('listaMaterias').replaceChildren(...materias.map(m => new Option(m[CAMPOS.materia])));
  $('dlgImportar').showModal();
};

$('btnCopiar').onclick = async () => {
  const materia = form.elements.materia.value.trim();
  if (!materia) return msg('Informe a matéria.', 'erro');
  const prompt = await montarPrompt(materia);
  try {
    await navigator.clipboard.writeText(prompt);
    msg('Prompt copiado. Cole no chat de IA e traga a resposta para cá.', 'sucesso');
  } catch {
    form.elements.resposta.value = prompt;
    msg('Não foi possível copiar. Copie o texto do campo abaixo e apague antes de colar a resposta.');
  }
};

function preparar() {
  const materia = form.elements.materia.value.trim();
  const modulos = separarModulos(form.elements.resposta.value);
  const numeros = Object.keys(modulos).map(Number);
  if (!materia) throw new Error('Informe a matéria.');
  if (!numeros.length) throw new Error('Nenhum "MÓDULO N" encontrado no texto colado.');
  if (numeros.some(n => n < 1 || n > CAMPOS.modulos.length)) {
    throw new Error('A planilha só tem os módulos 1 a 18.');
  }
  const grande = numeros.find(n => modulos[n].texto.length > LIMITE_CELULA);
  if (grande) throw new Error(`O módulo ${grande} passa do limite de uma célula.`);
  const existente = materias.find(m =>
    String(m[CAMPOS.materia]).trim().toLowerCase() === materia.toLowerCase());
  return { existente, numeros, dados: montarDados(materia, modulos, existente) };
}

form.onsubmit = async e => {
  e.preventDefault();
  const botao = $('btnGravar');
  try {
    botao.disabled = true;
    msg('Lendo a planilha...');
    materias = await Api.listar(); // evita duplicar matéria com lista desatualizada
    const { existente, numeros, dados } = preparar();
    const acao = existente ? 'Atualizar' : 'Criar';
    if (!confirm(`${acao} "${dados[CAMPOS.materia]}" com os módulos ${numeros.join(', ')}?`)) return msg('');
    msg('Salvando...');
    await (existente ? Api.atualizar(existente[CAMPOS.materia], dados) : Api.criar(dados));
    $('dlgImportar').close();
    await carregar();
  } catch (err) {
    msg(err.message, 'erro');
  } finally {
    botao.disabled = false;
  }
};
