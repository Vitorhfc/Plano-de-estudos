(() => {
  const CHAVE = 'planoEstudos.menu'; // 'fechado' | 'aberto' (só vale em telas largas)
  const raiz = document.documentElement;
  const menu = document.getElementById('menu');
  const fundo = document.getElementById('menuFundo');
  const botao = document.getElementById('btnMenu');
  const fechar = document.getElementById('btnMenuFechar');
  const larga = matchMedia('(min-width: 56rem)');

  // Telas largas: o menu fica ao lado do conteúdo e pode ser recolhido (classe em <html>, lida no <head> para não piscar).
  // Telas estreitas: o menu é uma gaveta sobre o conteúdo.
  const gaveta = () => menu.classList.contains('menu--aberto');
  const visivel = () => larga.matches ? !raiz.classList.contains('menu-recolhido') : gaveta();

  const atualizar = () => {
    fundo.hidden = larga.matches || !gaveta();
    botao.setAttribute('aria-expanded', visivel());
  };

  const definir = aberto => {
    if (larga.matches) {
      raiz.classList.toggle('menu-recolhido', !aberto);
      try { localStorage.setItem(CHAVE, aberto ? 'aberto' : 'fechado'); } catch { /* sem armazenamento */ }
    } else {
      menu.classList.toggle('menu--aberto', aberto);
    }
    atualizar();
  };

  const fecharGaveta = () => { menu.classList.remove('menu--aberto'); atualizar(); };

  botao.addEventListener('click', () => definir(!visivel()));
  fechar.addEventListener('click', () => definir(false));
  fundo.addEventListener('click', fecharGaveta);
  menu.addEventListener('click', e => { if (e.target.closest('.menu__item')) fecharGaveta(); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !gaveta()) return;
    e.preventDefault(); // avisa as outras telas de que o Esc já fechou o menu
    fecharGaveta();
  });
  larga.addEventListener('change', fecharGaveta);
  atualizar();
})();
