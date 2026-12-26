import { gsap } from 'gsap';
import { $$, moves, pass } from './stage';

let trip: gsap.core.Tween | undefined;

/** Lleva a una sección recorriendo la página. Cuanto más lejos, algo más tarda; pero poco, que nadie quiere esperar a un menú. */
function go(hash: string) {
  const section = document.querySelector<HTMLElement>(hash);
  if (!section) return;
  if (!moves) return section.scrollIntoView();
  // Donde lo dejaría el navegador: sin el título debajo del notch.
  const above = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const y = Math.min(section.getBoundingClientRect().top + scrollY - above, document.documentElement.scrollHeight - innerHeight);
  const screens = Math.abs(y - scrollY) / innerHeight, end = () => pass(false);
  trip?.kill();
  pass(true);
  // La dirección cambia al salir: así el botón de atrás devuelve a donde se estaba.
  if (location.hash !== hash) history.pushState(history.state, '', hash);
  trip = gsap.to(window, {
    // Si quien visita mueve la página, manda.
    scrollTo: { y, autoKill: true, onAutoKill: end }, duration: Math.min(1.7, 0.7 + 0.28 * Math.sqrt(screens)), ease: 'power3.inOut',
    // Y al llegar, el navegador se da por enterado: quien va con el teclado sigue desde ahí.
    onComplete: () => { location.replace(hash); end(); },
  });
}

/** Los enlaces a una sección: el menú y los botones de instalar. «Pruébalo aquí» tiene su propio viaje, en try.ts. */
export function travel() {
  for (const link of $$<HTMLAnchorElement>('a[href^="#"]:not(.skip, [href="#demo"])')) {
    link.addEventListener('click', (event) => {
      if (!moves || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      go(link.hash);
    });
  }
  // Lo pide lo de arriba: el engranaje del panel, y «Ir» en el aviso de una tarea.
  addEventListener('go', (event) => go((event as CustomEvent<string>).detail));
}
