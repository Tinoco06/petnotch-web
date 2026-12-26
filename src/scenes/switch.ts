import { $$, moves } from './stage';

/** Mac o Windows, y un idioma u otro. Lo hace el navegador (ver base.css); donde no sabe, a mano: sale una página y entra la otra. */
export function change() {
  const root = document.documentElement;
  // Al volver atrás, el navegador puede enseñar la página tal como se dejó.
  addEventListener('pageshow', () => root.classList.remove('leaves'));
  if (!moves || 'onpagereveal' in window) return;
  for (const link of $$<HTMLAnchorElement>('.system a, .language a')) {
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || link.ariaCurrent) return;
      event.preventDefault();
      root.classList.add('leaves');
      setTimeout(() => location.assign(link.href), 210);
    });
  }
}
