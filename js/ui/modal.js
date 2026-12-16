// Diálogos modais sobre o elemento <dialog>.
import { novoId } from '../core/util.js';
import { avisar } from './avisos.js';

function botao(rotulo, classe) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = classe ? `btn btn--${classe}` : 'btn';
  b.textContent = rotulo;
  return b;
}

/**
 * Abre um diálogo e devolve { elemento, corpo, fechar }.
 * `conteudo`: nó do DOM ou texto simples (texto nunca é lido como HTML).
 * `acoes`: [{ rotulo, classe, foco, aoClicar(modal) }]. O diálogo fecha após o
 * clique, salvo se `aoClicar` devolver (ou resolver para) false ou falhar.
 * `aoFechar`: chamado uma vez, qualquer que seja a forma de fechar.
 */
export function abrirModal({ titulo, conteudo = '', acoes = [], cheio = false, aoFechar } = {}) {
  const elemento = document.createElement('dialog');
  elemento.className = cheio ? 'modal modal--cheio' : 'modal';

  const cabeca = document.createElement('header');
  cabeca.className = 'modal__cabeca';
  const h = document.createElement('h2');
  h.id = `modal-${novoId()}`;
  h.textContent = titulo;
  elemento.setAttribute('aria-labelledby', h.id);
  const sair = botao('Fechar', 'sutil');
  cabeca.append(h, sair);

  const corpo = document.createElement('div');
  corpo.className = 'modal__corpo';
  corpo.append(conteudo);
  elemento.append(cabeca, corpo);

  let fechado = false;
  const fechar = () => {
    if (fechado) return;
    fechado = true;
    elemento.close();
    elemento.remove();
    aoFechar?.();
  };
  const modal = { elemento, corpo, fechar };

  let botaoFoco = null;
  if (acoes.length) {
    const rodape = document.createElement('footer');
    rodape.className = 'modal__rodape';
    for (const { rotulo, classe, foco, aoClicar } of acoes) {
      const b = botao(rotulo, classe);
      if (foco) botaoFoco = b;
      b.addEventListener('click', async () => {
        if (b.getAttribute('aria-busy') === 'true') return;
        b.setAttribute('aria-busy', 'true');
        try {
          if ((await aoClicar?.(modal)) !== false) fechar();
        } catch (erro) {
          console.error(erro);
          avisar(erro?.message || 'Não foi possível concluir. Tente de novo.', 'erro');
        } finally {
          b.removeAttribute('aria-busy');
        }
      });
      rodape.append(b);
    }
    elemento.append(rodape);
  }

  sair.addEventListener('click', fechar);
  // Esc dispara "cancel": fechamos por aqui para remover o elemento.
  elemento.addEventListener('cancel', (evento) => {
    evento.preventDefault();
    fechar();
  });
  elemento.addEventListener('close', fechar);

  document.body.append(elemento);
  elemento.showModal();
  botaoFoco?.focus();
  return modal;
}

/** Pergunta antes de uma ação. Resolve true só quando o usuário confirma. */
export function confirmar({ titulo, mensagem, rotulo = 'Confirmar', perigo = false }) {
  return new Promise((resolver) => {
    let resposta = false;
    abrirModal({
      titulo,
      conteudo: mensagem,
      aoFechar: () => resolver(resposta),
      acoes: [
        { rotulo: 'Cancelar', foco: perigo },
        {
          rotulo,
          classe: perigo ? 'perigo' : 'primario',
          foco: !perigo,
          aoClicar: () => { resposta = true; },
        },
      ],
    });
  });
}
