// Modal da fonte de dados (Local, Drive ou Planilha) e escolha do primeiro acesso.
import { abrirModal } from './modal.js';
import { avisar } from './avisos.js';
import { lerConfig, salvarConfig } from '../data/local.js';
import {
  definirFonte, fonteAtual, importarBackup, exportarJSON, entrarGoogle, testarConexao,
} from '../data/repositorio.js';

const OPCOES = [
  { id: 'local', rotulo: 'Só neste navegador', ajuda: 'Os dados ficam neste aparelho. Use o backup JSON para levá-los a outro.' },
  { id: 'drive', rotulo: 'Google Drive', ajuda: 'Guarda plano e anotações na pasta "Plano de Estudos" do seu Drive. Exige um Client ID do Google.' },
  { id: 'planilha', rotulo: 'Planilha Google', ajuda: 'Guarda só matérias e módulos, via Apps Script. Exige a URL e a chave do script.' },
];

function el(tag, classe, texto) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

function criarCampo(rotulo, tipo, valor) {
  const rot = el('label', 'campo');
  const entrada = el('input');
  Object.assign(entrada, { type: tipo, value: valor, autocomplete: 'off', spellcheck: false });
  rot.append(el('span', '', rotulo), entrada);
  return { rot, entrada };
}

function criarOpcao({ id, rotulo, ajuda }, marcada) {
  const rot = el('label', 'campo');
  const radio = el('input');
  Object.assign(radio, { type: 'radio', name: 'fonte', value: id, checked: marcada });
  const texto = el('span', '', rotulo);
  texto.append(el('br'), el('small', '', ajuda));
  rot.append(radio, texto);
  return rot;
}

function criarBackup() {
  const bloco = el('div');
  bloco.append(el('p', '', 'Backup do mapa em arquivo JSON (funciona em qualquer fonte).'));
  const exportar = el('button', 'btn', 'Exportar backup');
  const importar = el('button', 'btn', 'Importar backup');
  const arquivo = Object.assign(el('input'), { type: 'file', accept: '.json,application/json', hidden: true });
  for (const b of [exportar, importar]) b.type = 'button';

  exportar.addEventListener('click', () => {
    try {
      avisar(`Backup baixado: ${exportarJSON()}`, 'ok');
    } catch (erro) {
      avisar(erro.message || 'Não foi possível exportar o backup.', 'erro');
    }
  });
  importar.addEventListener('click', () => arquivo.click());
  arquivo.addEventListener('change', async () => {
    const [escolhido] = arquivo.files;
    arquivo.value = '';
    if (!escolhido) return;
    try {
      await importarBackup(escolhido);
      avisar('Backup importado e mesclado com os dados deste navegador.', 'ok');
    } catch (erro) {
      avisar(erro.message || 'Não foi possível importar o backup.', 'erro');
    }
  });
  bloco.append(exportar, importar, arquivo);
  return bloco;
}

/** Valida, grava os dados da fonte escolhida e testa o acesso. Lança Error em português. */
async function preparar(fonte, c) {
  if (fonte === 'drive') {
    const clientId = c.clientId.value.trim();
    if (!clientId) throw new Error('Informe o Client ID do Google.');
    salvarConfig({ clientId });
    // Sem nenhum await antes: o login precisa nascer do clique, senão o pop-up é bloqueado.
    await entrarGoogle();
  } else if (fonte === 'planilha') {
    const url = c.url.value.trim();
    const chave = c.chave.value.trim();
    try {
      new URL(url);
    } catch {
      throw new Error('Informe a URL do Web App (começa com https://script.google.com/…).');
    }
    if (!chave) throw new Error('Informe a chave da planilha.');
    salvarConfig({ urlPlanilha: url, chavePlanilha: chave });
    try {
      await testarConexao();
    } catch (erro) {
      if (!erro.offline) throw erro;
      avisar('Sem internet: a planilha não foi testada. Os dados foram salvos assim mesmo.', 'info');
    }
  }
}

/**
 * Abre a escolha da fonte de dados. Resolve com a fonte escolhida ('local', 'drive' ou
 * 'planilha') ou com null se o usuário fechar sem salvar.
 * `primeiroAcesso: true` esconde a opção "só nesta tela".
 */
export function abrirConfigFonte({ primeiroAcesso = false } = {}) {
  return new Promise((resolver) => {
    const config = lerConfig();
    const atual = fonteAtual();
    const inicial = atual.fonte || 'local';
    let escolhida = null;

    const conteudo = el('div');
    const grupo = el('fieldset');
    grupo.append(el('legend', '', 'Onde guardar os dados?'));
    for (const opcao of OPCOES) grupo.append(criarOpcao(opcao, opcao.id === inicial));

    const campos = {
      clientId: criarCampo('Client ID do Google', 'text', config.clientId),
      url: criarCampo('URL do Web App (Apps Script)', 'url', config.urlPlanilha),
      chave: criarCampo('Chave da planilha', 'password', config.chavePlanilha),
    };
    const secaoDrive = el('div');
    secaoDrive.append(campos.clientId.rot);
    const secaoPlanilha = el('div');
    secaoPlanilha.append(campos.url.rot, campos.chave.rot);

    const caixa = Object.assign(el('input'), { type: 'checkbox', checked: atual.soNestaTela });
    const soTela = el('label', 'campo');
    soTela.append(caixa, el('span', '', 'Usar só nesta tela (vale até fechar a aba)'));
    soTela.hidden = primeiroAcesso;

    const mostrar = () => {
      const fonte = grupo.querySelector('input[name="fonte"]:checked').value;
      secaoDrive.hidden = fonte !== 'drive';
      secaoPlanilha.hidden = fonte !== 'planilha';
    };
    grupo.addEventListener('change', mostrar);
    mostrar();
    conteudo.append(grupo, secaoDrive, secaoPlanilha, soTela, criarBackup());

    const salvar = {
      rotulo: 'Salvar',
      classe: 'primario',
      foco: true,
      aoClicar: async () => {
        const fonte = grupo.querySelector('input[name="fonte"]:checked').value;
        await preparar(fonte, {
          clientId: campos.clientId.entrada, url: campos.url.entrada, chave: campos.chave.entrada,
        });
        definirFonte(fonte, { soNestaTela: caixa.checked && !primeiroAcesso });
        escolhida = fonte;
        avisar('Fonte de dados salva.', 'ok');
      },
    };
    abrirModal({
      titulo: primeiroAcesso ? 'Bem-vindo! Escolha onde guardar seus dados' : 'Fonte de dados',
      conteudo,
      acoes: primeiroAcesso ? [salvar] : [{ rotulo: 'Cancelar' }, salvar],
      aoFechar: () => resolver(escolhida),
    });
  });
}

/**
 * Garante que existe uma fonte de dados. Chame no início de toda tela.
 * Se o usuário fechar a escolha sem decidir, usa o armazenamento local.
 */
export async function exigirFonte() {
  const { fonte } = fonteAtual();
  if (fonte) return fonte;
  const escolhida = await abrirConfigFonte({ primeiroAcesso: true });
  if (escolhida) return escolhida;
  definirFonte('local');
  avisar('Usando só este navegador. Troque quando quiser em Configurações.', 'info');
  return 'local';
}
