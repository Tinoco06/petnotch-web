import { $$, front, passing } from './stage';

/** Al señalar una, se enseña arriba. Al irse, se queda como estaba. Con el dedo señala el scroll: la que va por el centro. */
export function more() {
  const rows = $$('[data-show]'), isTouch = matchMedia('(hover: none)').matches;
  // En una tableta, más abajo: el panel no debe caer sobre el título.
  const line = matchMedia('(min-width: 600px)').matches ? '-60% 0px -30% 0px' : '-46% 0px -44% 0px';
  let current: HTMLElement | undefined;

  function select(row?: HTMLElement) {
    if (row === current) return;
    if (current) { current.classList.remove('on'); front.end(current.dataset.show!); }
    current = row;
    if (!row) return;
    row.classList.add('on');
    front.show(row.dataset.show!);
  }

  for (const row of rows) {
    row.addEventListener('focusin', (event) => { if ((event.target as Element).matches(':focus-visible')) select(row); });
    row.addEventListener('focusout', () => { if (!isTouch) select(); });
    if (isTouch) {
      // Un momento en el centro, para que al pasar deprisa no salte de una a otra.
      let rest = 0;
      new IntersectionObserver(([entry]) => {
        clearTimeout(rest);
        if (entry.isIntersecting) rest = window.setTimeout(() => { if (!passing()) select(row); }, 140);
        else if (row === current) select();
      }, { rootMargin: line }).observe(row);
      row.addEventListener('click', () => select(row));
      continue;
    }
    row.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') select(row); });
    row.addEventListener('pointerleave', (event) => { if (event.pointerType === 'mouse') select(); });
    // Si se va de la pantalla, no se queda nada abierto.
    new IntersectionObserver(([entry]) => { if (!entry.isIntersecting && row === current) select(); }).observe(row);
  }
}
