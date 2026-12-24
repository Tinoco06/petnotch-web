import { $$, front } from './stage';

/** Al señalar una, se enseña arriba. Al irse, se queda como estaba. */
export function more() {
  const rows = $$('[data-show]');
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
    row.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') select(row); });
    row.addEventListener('pointerleave', (event) => { if (event.pointerType === 'mouse') select(); });
    row.addEventListener('focusin', (event) => { if ((event.target as Element).matches(':focus-visible')) select(row); });
    row.addEventListener('focusout', () => select());
    // Con el dedo: tocar enseña, y tocar otra vez lo quita.
    row.addEventListener('click', (event) => { if ((event as PointerEvent).pointerType === 'touch') select(current === row ? undefined : row); });
    // Si se va de la pantalla, no se queda nada abierto.
    new IntersectionObserver(([entry]) => { if (!entry.isIntersecting && row === current) select(); }).observe(row);
  }
}
