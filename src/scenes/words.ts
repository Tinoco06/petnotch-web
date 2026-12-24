import { $$, moves } from './stage';

/** Los títulos entran al llegar a ellos. Solo se esconden los que aún no se ven, y desde aquí: si esto fallara, se leerían igual. */
export function words() {
  if (!moves) return;
  const arrive = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      arrive.unobserve(target);
      target.classList.remove('wait');
      // Con la última en su sitio, las ventanas sobran.
      setTimeout(() => target.classList.add('free'), 800 + 60 * target.querySelectorAll('.word').length);
    }
  }, { rootMargin: '0px 0px -10% 0px' });
  for (const title of $$('main .words, footer .words')) {
    if (title.getBoundingClientRect().top < innerHeight) { title.classList.add('free'); continue; }
    title.classList.add('wait');
    arrive.observe(title);
  }
}

/** Un párrafo que se enciende palabra a palabra. Devuelve cómo ponerlo: 0, apagado; 1, entero. */
export function lighter(text: Element) {
  const all = $$('.w', text);
  let lit = -1;
  return (progress: number) => {
    const next = Math.round(progress * all.length);
    if (next === lit) return;
    lit = next;
    all.forEach((word, i) => word.classList.toggle('dim', i >= lit));
  };
}
