// Prompts: monta e administra modelos e importa o mapa gerado pela IA.
import { aplicarTema } from '../ui/tema.js';
import { montarNavegacao } from '../ui/navegacao.js';
import { abrirConfigFonte, exigirFonte } from '../ui/config-fonte.js';
import { abrirModal, confirmar } from '../ui/modal.js';
import { avisar } from '../ui/avisos.js';
import { ouvir } from '../core/eventos.js';
import { PRIORIDADES, DIFICULDADES, TIPOS_PROVA, FORMATOS } from '../core/constantes.js';
import { carregar, salvarMateria, lerPrompts, salvarPrompts, lerConfig } from '../data/repositorio.js';
import { MODELOS, VARIAVEIS, preencher, interpretarMapa, mesclarModulos, chave } from '../features/modelos-prompts.js';

const porId = (id) => document.getElementById(id);
const rotuloDe = (lista, id) => lista.find((item) => item.id === id)?.rotulo ?? '';
const TAMANHO_MAXIMO = 1024 * 1024;

let materias = [];
let modeloAtual = Object.keys(MODELOS)[0];
let textoSalvo = '';

function el(tag, classe, texto) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

/** Executa a ação e mostra a falha em um aviso. */
function aoClicar(id, acao, evento = 'click') {
  porId(id).addEventListener(evento, async (e) => {
    try {
      await acao(e);
    } catch (erro) {
      console.error(erro);
      avisar(erro?.message || 'Não foi possível concluir. Tente de novo.', 'erro');
    }
  });
}

function opcoes(select, pares, valor = select.value) {
  select.replaceChildren(...pares.map(([id, rotulo]) => new Option(rotulo, id)));
  select.value = valor;
  if (select.selectedIndex < 0) select.selectedIndex = 0;
}

const todosModelos = () => ({ ...MODELOS, ...lerPrompts() });
const materiaEscolhida = () => materias.find((m) => m.id === porId('prompt-materia').value);
const temAlteracao = () => porId('prompt-texto').value !== textoSalvo;

/* ---------- Montagem do prompt ---------- */

function valores() {
  const materia = materiaEscolhida();
  const modulo = materia?.modulos.find((m) => m.id === porId('prompt-modulo').value);
  return {
    materia: materia?.nome ?? porId('prompt-nome').value.trim(),
    objetivo: rotuloDe(TIPOS_PROVA, materia?.tipoProva ?? porId('prompt-objetivo').value),
    dificuldade: rotuloDe(DIFICULDADES, materia?.dificuldade ?? porId('prompt-dificuldade').value),
    prioridade: rotuloDe(PRIORIDADES, materia?.prioridade ?? 'media'),
    formato: rotuloDe(FORMATOS, lerConfig().formato),
    modulo: modulo?.titulo ?? '',
    topicos: modulo?.topicos.map((t) => `- ${t}`).join('\n') ?? '',
    lista_modulos: materia?.modulos.map((m) => `${m.ordem}. ${m.titulo}`).join('\n') ?? '',
  };
}

function atualizarPrevia() {
  const { texto, problemas } = preencher(porId('prompt-texto').value, valores());
  porId('prompt-problemas').replaceChildren(...problemas.map((p) => el('li', '', p)));
  porId('prompt-previa').value = problemas.length ? '' : texto;
  porId('prompt-copiar').disabled = problemas.length > 0;
}

function atualizarCampos() {
  const materia = materiaEscolhida();
  for (const id of ['campo-nome', 'campo-objetivo', 'campo-dificuldade']) porId(id).hidden = Boolean(materia);
  porId('campo-modulo').hidden = !materia;
  opcoes(porId('prompt-modulo'), materia?.modulos.length
    ? materia.modulos.map((m) => [m.id, `${m.ordem}. ${m.titulo}`])
    : [['', 'Sem módulos']],
  porId('prompt-modulo').value || materia?.moduloAtualId || '');
  atualizarPrevia();
}

function mostrarModelo(nome) {
  const modelos = todosModelos();
  modeloAtual = Object.hasOwn(modelos, nome) ? nome : Object.keys(MODELOS)[0];
  opcoes(porId('prompt-modelo'), Object.keys(modelos).map((n) => [n, n]), modeloAtual);
  textoSalvo = modelos[modeloAtual];
  porId('prompt-texto').value = textoSalvo;
  const original = Object.hasOwn(MODELOS, modeloAtual);
  porId('prompt-restaurar').hidden = !original;
  porId('prompt-restaurar').disabled = !Object.hasOwn(lerPrompts(), modeloAtual);
  porId('prompt-excluir').hidden = original;
  atualizarPrevia();
}

const descartar = () => !temAlteracao() || confirmar({
  titulo: 'Descartar alterações',
  mensagem: `O texto de "${modeloAtual}" não foi salvo. Descartar?`,
  rotulo: 'Descartar',
  perigo: true,
});

/* ---------- Gestão dos modelos ---------- */

function salvar() {
  const texto = porId('prompt-texto').value;
  if (!texto.trim()) throw new Error('O prompt está vazio.');
  const editados = lerPrompts();
  if (MODELOS[modeloAtual] === texto) delete editados[modeloAtual];
  else editados[modeloAtual] = texto;
  salvarPrompts(editados);
  mostrarModelo(modeloAtual);
  avisar('Prompt salvo.', 'ok');
}

function duplicar() {
  const modelos = todosModelos();
  let nome = `${modeloAtual} (cópia)`;
  for (let n = 2; Object.hasOwn(modelos, nome); n += 1) nome = `${modeloAtual} (cópia ${n})`;
  salvarPrompts({ ...lerPrompts(), [nome]: porId('prompt-texto').value });
  mostrarModelo(nome);
  avisar('Cópia criada.', 'ok');
}

/** Restaura um modelo original ou exclui uma cópia: nos dois casos, remove o texto salvo. */
async function remover() {
  const original = Object.hasOwn(MODELOS, modeloAtual);
  const sim = await confirmar({
    titulo: original ? 'Restaurar original' : 'Excluir prompt',
    mensagem: original
      ? `Perder as alterações de "${modeloAtual}" e voltar ao texto original?`
      : `Excluir "${modeloAtual}"?`,
    rotulo: original ? 'Restaurar' : 'Excluir',
    perigo: true,
  });
  if (!sim) return;
  const editados = lerPrompts();
  delete editados[modeloAtual];
  salvarPrompts(editados);
  mostrarModelo(modeloAtual);
}

function exportar() {
  const dados = { tipo: 'pe-prompts', versao: 1, prompts: todosModelos() };
  const link = el('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json' }));
  link.download = 'prompts-plano-de-estudos.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

async function importar(evento) {
  const arquivo = evento.target.files[0];
  evento.target.value = '';
  if (!arquivo) return;
  if (arquivo.size > TAMANHO_MAXIMO) throw new Error('Arquivo grande demais para um conjunto de prompts.');
  let dados;
  try {
    dados = JSON.parse(await arquivo.text());
  } catch {
    throw new Error('O arquivo não é um JSON válido.');
  }
  const lista = Object.entries(dados?.prompts ?? {});
  if (dados?.tipo !== 'pe-prompts' || !lista.length
    || lista.some(([nome, texto]) => !nome.trim() || typeof texto !== 'string')) {
    throw new Error('O arquivo não é uma exportação de prompts.');
  }
  const atuais = todosModelos();
  const novos = lista.filter(([nome, texto]) => atuais[nome] !== texto);
  const trocados = novos.filter(([nome]) => Object.hasOwn(atuais, nome));
  if (trocados.length && !await confirmar({
    titulo: 'Substituir prompts',
    mensagem: `O arquivo substitui: ${trocados.map(([nome]) => nome).join(', ')}.`,
    rotulo: 'Substituir',
    perigo: true,
  })) return;
  salvarPrompts({ ...lerPrompts(), ...Object.fromEntries(novos) });
  mostrarModelo(modeloAtual);
  avisar(`${novos.length} prompt(s) importado(s).`, 'ok');
}

async function copiar() {
  const previa = porId('prompt-previa');
  try {
    await navigator.clipboard.writeText(previa.value);
    avisar('Prompt copiado. Cole na sua ferramenta de IA.', 'ok');
  } catch {
    previa.select();
    avisar('Não consegui copiar. O texto está selecionado: copie manualmente.', 'erro');
  }
}

/* ---------- Importação do mapa ---------- */

const mostrarErros = (erros) => porId('mapa-erros').replaceChildren(...erros.map((e) => el('li', '', e)));

/** Matéria que receberá o mapa: a escolhida na tela ou, se for nova, a de mesmo nome. */
function destino(nome) {
  const escolhida = materiaEscolhida();
  if (escolhida) return escolhida;
  const iguais = materias.filter((m) => chave(m.nome) === chave(nome));
  if (iguais.length > 1) throw new Error(`Há mais de uma matéria "${nome}". Escolha uma no campo Matéria.`);
  return iguais[0];
}

async function previa() {
  const mapa = interpretarMapa(porId('mapa-resposta').value);
  mostrarErros(mapa.erros);
  if (mapa.erros.length) return;
  await atualizarDados();
  const nome = materiaEscolhida()?.nome ?? (porId('prompt-nome').value.trim() || mapa.materia);
  if (!nome) {
    mostrarErros(['Escolha a matéria ou informe o nome da nova matéria.']);
    return;
  }
  const alvo = destino(nome);

  const conteudo = el('div');
  const resumo = el('p');
  const lista = el('ol');
  const manter = el('input');
  manter.type = 'checkbox';
  manter.checked = true;
  const opcao = el('label');
  opcao.append(manter, ' Manter os módulos atuais que não aparecem na resposta');

  const desenhar = () => {
    const plano = mesclarModulos(alvo?.modulos ?? [], mapa.modulos, manter.checked);
    const situacao = (m) => {
      if (plano.novos.includes(m)) return 'novo';
      if (plano.ausentes.includes(m)) return 'fora da resposta, mantido';
      return m.concluido ? 'já existe, segue concluído' : 'já existe';
    };
    resumo.textContent = alvo
      ? `Atualizar "${alvo.nome}": ${plano.mantidos.length} já existente(s), ${plano.novos.length} novo(s), `
        + `${plano.ausentes.length} fora da resposta${manter.checked ? ' (mantidos)' : ' (serão excluídos)'}.`
      : `Criar "${nome}" com ${plano.modulos.length} módulo(s).`;
    lista.replaceChildren(...plano.modulos.map((m) =>
      el('li', '', `${m.titulo} — ${situacao(m)}, ${m.topicos.length} tópico(s)`)));
    opcao.hidden = !plano.ausentes.length;
  };
  manter.addEventListener('change', desenhar);
  desenhar();
  const antes = alvo?.atualizadoEm;
  conteudo.append(resumo, opcao, lista);

  abrirModal({
    titulo: 'Prévia do mapa',
    conteudo,
    acoes: [{ rotulo: 'Cancelar' }, {
      rotulo: 'Confirmar importação',
      classe: 'primario',
      aoClicar: async () => {
        await atualizarDados();
        const atual = alvo && materias.find((m) => m.id === alvo.id);
        if (alvo && atual?.atualizadoEm !== antes) {
          throw new Error('A matéria mudou desde a prévia. Feche e gere a prévia de novo.');
        }
        const { modulos } = mesclarModulos(atual?.modulos ?? [], mapa.modulos, manter.checked);
        const salva = await salvarMateria(atual ? { id: atual.id, modulos } : {
          nome,
          tipoProva: porId('prompt-objetivo').value,
          dificuldade: porId('prompt-dificuldade').value,
          modulos,
        });
        porId('mapa-resposta').value = '';
        porId('prompt-materia').value = salva.id;
        atualizarCampos();
        avisar('Mapa importado. Veja no Mapa.', 'ok');
      },
    }],
  });
}

/* ---------- Início ---------- */

async function atualizarDados() {
  materias = (await carregar()).materias.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  opcoes(porId('prompt-materia'), [['', 'Nova matéria'], ...materias.map((m) => [m.id, m.nome])]);
  atualizarCampos();
}

async function iniciar() {
  aplicarTema();
  montarNavegacao('prompts');

  const pares = (lista) => lista.map(({ id, rotulo }) => [id, rotulo]);
  opcoes(porId('prompt-objetivo'), pares(TIPOS_PROVA), 'enem');
  opcoes(porId('prompt-dificuldade'), pares(DIFICULDADES), 'base-fraca');
  for (const [nome, descricao] of Object.entries(VARIAVEIS)) {
    porId('prompt-variaveis').append(el('dt', '', `{{${nome}}}`), el('dd', '', descricao));
  }

  aoClicar('prompts-config', () => abrirConfigFonte());
  aoClicar('prompt-materia', atualizarCampos, 'change');
  for (const id of ['prompt-nome', 'prompt-texto']) aoClicar(id, atualizarPrevia, 'input');
  for (const id of ['prompt-objetivo', 'prompt-dificuldade', 'prompt-modulo']) aoClicar(id, atualizarPrevia, 'change');
  aoClicar('prompt-modelo', async () => {
    const escolhido = porId('prompt-modelo').value;
    if (await descartar()) mostrarModelo(escolhido);
    else porId('prompt-modelo').value = modeloAtual;
  }, 'change');
  aoClicar('prompt-salvar', salvar);
  aoClicar('prompt-duplicar', duplicar);
  aoClicar('prompt-restaurar', remover);
  aoClicar('prompt-excluir', remover);
  aoClicar('prompt-exportar', exportar);
  aoClicar('prompt-importar', async () => { if (await descartar()) porId('prompt-arquivo').click(); });
  aoClicar('prompt-arquivo', importar, 'change');
  aoClicar('prompt-copiar', copiar);
  aoClicar('mapa-previa', previa);
  window.addEventListener('beforeunload', (e) => { if (temAlteracao()) e.preventDefault(); });

  mostrarModelo(modeloAtual);
  await exigirFonte();
  ouvir('dados:alterados', () => atualizarDados().catch((erro) => avisar(erro.message, 'erro')));
  await atualizarDados();
}

iniciar().catch((erro) => {
  console.error(erro);
  avisar(`${erro.message || 'Algo deu errado ao iniciar.'} Recarregue a página.`, 'erro');
});
