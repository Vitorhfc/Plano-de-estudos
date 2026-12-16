// Menu principal: trilho lateral no desktop e barra inferior no celular.
import { escapar } from '../core/util.js';

const icone = (caminho) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ` +
  `stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${caminho}"/></svg>`;

const ITENS = [
  { id: 'inicio', rotulo: 'Início', href: 'index.html', desenho: 'M3 11l9-8 9 8M5 10v10h14V10' },
  { id: 'mapa', rotulo: 'Mapa', href: 'mapa.html', desenho: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zm0 0v14m6-12v14' },
  { id: 'prompts', rotulo: 'Prompts', href: 'prompts.html', desenho: 'M4 5h16v11H9l-5 4zM8 9h8M8 12h5' },
  { id: 'ler', rotulo: 'Ler', href: 'ler.html', desenho: 'M12 6c-2-2-5-2-9-1v14c4-1 7-1 9 1 2-2 5-2 9-1V5c-4-1-7-1-9 1zm0 0v14' },
];

/**
 * Cria o menu no início do <body>. Chamar de novo substitui o anterior.
 * `paginaAtual`: 'inicio', 'mapa', 'prompts' ou 'ler'.
 */
export function montarNavegacao(paginaAtual) {
  const nav = document.createElement('nav');
  nav.className = 'nav';
  nav.setAttribute('aria-label', 'Principal');

  const itens = ITENS.map(({ id, rotulo, href, desenho }) => {
    const atual = id === paginaAtual ? ' aria-current="page"' : '';
    return `<li><a class="nav__item" href="${escapar(href)}"${atual}>` +
      `${icone(desenho)}<span class="nav__rotulo">${escapar(rotulo)}</span></a></li>`;
  }).join('');
  nav.innerHTML = `<ul class="nav__lista">${itens}</ul>`;

  document.querySelector('body > .nav')?.remove();
  document.body.prepend(nav);
  return nav;
}
