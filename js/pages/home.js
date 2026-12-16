// Homepage: mostra a matéria e o módulo para continuar e os atalhos.
import { aplicarTema } from '../ui/tema.js';
import { montarNavegacao } from '../ui/navegacao.js';
import { abrirConfigFonte, exigirFonte } from '../ui/config-fonte.js';
import { carregando, estadoVazio, estadoErro } from '../ui/avisos.js';
import { ouvir } from '../core/eventos.js';
import { carregar, fonteAtual } from '../data/repositorio.js';

const ROTULOS_FONTE = { local: 'só este navegador', drive: 'Google Drive', planilha: 'Planilha Google' };
const ENCERRADAS = ['cancelado', 'finalizado', 'pausado'];

let rodada = 0;

function el(tag, classe, texto) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

/** Matéria a continuar: prefere "estudando", depois a mais recente. Devolve { materia, modulo } ou null. */
function escolher(materias) {
  const abertas = materias
    .filter((m) => !ENCERRADAS.includes(m.status) && m.modulos.some((x) => !x.concluido))
    .sort((a, b) => (b.status === 'estudando') - (a.status === 'estudando')
      || b.atualizadoEm.localeCompare(a.atualizadoEm));
  const materia = abertas[0];
  if (!materia) return null;
  const modulo = materia.modulos.find((x) => x.id === materia.moduloAtualId && !x.concluido)
    ?? materia.modulos.find((x) => !x.concluido);
  return { materia, modulo };
}

function cartao({ materia, modulo }) {
  const total = materia.modulos.length;
  const feitos = materia.modulos.filter((x) => x.concluido).length;
  const bloco = el('div', 'continuar__cartao');

  const trilha = el('ul', 'continuar__trilha');
  trilha.setAttribute('role', 'img');
  trilha.setAttribute('aria-label', `${feitos} de ${total} módulos concluídos`);
  for (const m of materia.modulos) {
    const classe = ['continuar__seg'];
    if (m.concluido) classe.push('continuar__seg--feito');
    if (m.id === modulo.id) classe.push('continuar__seg--atual');
    const seg = el('li', classe.join(' '));
    seg.setAttribute('aria-hidden', 'true');
    trilha.append(seg);
  }

  const destino = new URLSearchParams({ materia: materia.id, modulo: modulo.id });
  const estudar = el('a', 'btn btn--primario', 'Estudar');
  estudar.href = `mapa.html?${destino}`;

  bloco.append(
    el('h3', 'continuar__materia', materia.nome),
    el('p', 'continuar__modulo', `Módulo ${modulo.ordem} — ${modulo.titulo}`),
    trilha,
    el('p', 'continuar__progresso', `${feitos} de ${total} módulos concluídos`),
    estudar,
  );
  return bloco;
}

function vazioComLink(area, { titulo, texto }, rotulo) {
  const bloco = estadoVazio(area, { titulo, texto });
  const link = el('a', 'btn continuar__vazio-acao', rotulo);
  link.href = 'mapa.html';
  bloco.append(link);
}

function atualizarSelo() {
  const selo = document.getElementById('home-fonte');
  const { fonte, soNestaTela } = fonteAtual();
  selo.hidden = !soNestaTela;
  selo.textContent = soNestaTela ? `Usando ${ROTULOS_FONTE[fonte] ?? fonte} nesta tela.` : '';
}

async function desenhar() {
  const minha = ++rodada;
  const area = document.getElementById('home-continuar');
  atualizarSelo();
  carregando(area);
  try {
    const { materias } = await carregar();
    if (minha !== rodada) return;
    const alvo = escolher(materias);
    if (alvo) area.replaceChildren(cartao(alvo));
    else if (!materias.length) {
      vazioComLink(area, {
        titulo: 'Nenhuma matéria ainda',
        texto: 'Crie sua primeira matéria e o mapa de módulos no Mapa.',
      }, 'Abrir o Mapa');
    } else if (materias.every((m) => m.modulos.length && m.modulos.every((x) => x.concluido))) {
      vazioComLink(area, { titulo: 'Tudo concluído', texto: 'Todos os módulos estão concluídos.' }, 'Ver o Mapa');
    } else {
      vazioComLink(area, {
        titulo: 'Nada para continuar agora',
        texto: 'Adicione módulos a uma matéria ou retome uma pausada no Mapa.',
      }, 'Abrir o Mapa');
    }
  } catch (erro) {
    if (minha !== rodada) return;
    const detalhe = erro.erros?.[0] ? ` ${erro.erros[0]}` : '';
    estadoErro(area, {
      titulo: 'Não foi possível abrir seus dados',
      texto: `${erro.message}${detalhe} Em "Fonte de dados", exporte um backup ou importe outro arquivo.`,
    });
  }
}

async function iniciar() {
  aplicarTema();
  montarNavegacao('inicio');
  document.getElementById('home-config').addEventListener('click', () => abrirConfigFonte());
  await exigirFonte();
  ouvir('dados:alterados', desenhar);
  await desenhar();
}

iniciar().catch((erro) => {
  console.error(erro);
  estadoErro(document.getElementById('home-continuar'), {
    titulo: 'Algo deu errado ao iniciar',
    texto: `${erro.message || 'Erro desconhecido.'} Recarregue a página.`,
  });
});
