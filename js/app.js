let materias = [];
let atual = null; // matéria em edição; null = criação

function avisar(texto = '', tipo = '') {
  const aviso = $('aviso');
  aviso.textContent = texto;
  aviso.dataset.tipo = tipo;
}

function filtrar() {
  const termo = $('busca').value.trim().toLowerCase();
  const filtros = { 'Prova': $('fProva').value, 'Prioridade': $('fPrioridade').value, 'Status': $('fStatus').value };
  const visiveis = materias.filter(m =>
    Object.entries(filtros).every(([k, v]) => !v || m[k] === v) &&
    [CAMPOS.materia, ...CAMPOS.modulos].some(c => String(m[c] ?? '').toLowerCase().includes(termo)));
  UI.lista(visiveis, abrir);
  const vazio = materias.length ? 'Nenhuma matéria com esses filtros.' : 'Nenhuma matéria ainda. Clique em "Nova matéria".';
  avisar(visiveis.length ? '' : vazio);
}

function abrir(item) {
  atual = item;
  UI.formulario(item);
}

async function carregar() {
  avisar('Carregando...');
  try {
    materias = await Api.listar();
    UI.resumo(materias);
    filtrar();
  } catch (e) {
    avisar(e.message, 'erro');
  }
}

async function executar(acao) {
  const botoes = $('formMateria').querySelectorAll('button');
  botoes.forEach(b => b.disabled = true);
  $('erroForm').textContent = '';
  try {
    await acao();
    $('dlgMateria').close();
    await carregar();
  } catch (e) {
    $('erroForm').textContent = e.message;
  } finally {
    botoes.forEach(b => b.disabled = false);
  }
}

$('formMateria').onsubmit = e => {
  e.preventDefault();
  const dados = Object.fromEntries(new FormData(e.target));
  // Só os módulos exibidos têm caixa de seleção; os demais ficam como estão na planilha
  CAMPOS.concluidos.forEach(c => { if (e.target.elements[c]) dados[c] = e.target.elements[c].checked; });
  const nome = dados[CAMPOS.materia] = dados[CAMPOS.materia].trim();
  // O script não valida nome duplicado ao renomear, então validamos aqui
  const duplicada = materias.some(m => m !== atual && String(m[CAMPOS.materia]).trim().toLowerCase() === nome.toLowerCase());
  if (!nome || duplicada) {
    $('erroForm').textContent = nome ? 'Já existe uma matéria com esse nome.' : 'Informe a matéria.';
    return;
  }
  executar(() => atual ? Api.atualizar(atual[CAMPOS.materia], dados) : Api.criar(dados));
};

$('btnExcluir').onclick = () => {
  if (confirm(`Excluir "${atual[CAMPOS.materia]}" da planilha?`)) executar(() => Api.remover(atual[CAMPOS.materia]));
};

function configurar() {
  const { url = '', token = '' } = Api.config();
  $('formConfig').elements.url.value = url;
  $('formConfig').elements.token.value = token;
  $('dlgConfig').showModal();
}

$('formConfig').onsubmit = e => {
  e.preventDefault();
  Api.salvarConfig({ url: e.target.elements.url.value.trim(), token: e.target.elements.token.value.trim() });
  $('dlgConfig').close();
  carregar();
};

document.querySelectorAll('[data-fechar]').forEach(b => b.onclick = () => b.closest('dialog').close());
$('btnNova').onclick = () => abrir(null);
$('btnConfig').onclick = configurar;
$('btnRecarregar').onclick = carregar;
['busca', 'fProva', 'fPrioridade', 'fStatus'].forEach(id => $(id).oninput = filtrar);

UI.montarFiltros();
if (Api.config().url) carregar(); else configurar();
