import { say } from '../lib/say';
import { Sprite } from '../lib/sprite';
import { whileVisible } from '../lib/ticker';
import { $, $$, moves, standIn } from './stage';

/** Windows. Los medidores se llenan al llegar y luego se mueven un poco, como los de verdad. Solo mientras se ven. */
export function computer() {
  const section = $('.computer'), pipo = new Sprite('pipo', $('.pipo .sprite', section));
  standIn(pipo);
  if (!moves) return;
  const rows = $$('li', section).map((row) => ({ bar: $('i > i', row), text: $('span', row), words: $('span', row).textContent! }));
  const [processor, , graphics, disk] = rows;
  const meters = [{ ...processor, usual: 16, swing: 14 }, { ...graphics, usual: 12, swing: 8 }, { ...disk, usual: 3, swing: 5 }];
  let next = Infinity, since = 0;
  /** Las cifras suben con sus barras. En la memoria, solo la que se usa. */
  const count = (progress: number) => {
    const eased = 1 - (1 - progress) ** 4;
    for (const { text, words } of rows) text.textContent = words.replace(/^[\d.]+/, (figure) => (Number(figure) * eased).toFixed(figure.includes('.') ? 1 : 0));
  };
  count(0);

  whileVisible(section, (_, now) => {
    pipo.tick(now);
    if (since < 0) since = now;
    if (since > 0) {
      const progress = Math.min(1, (now - since) / 0.9);
      count(progress);
      if (progress === 1) since = 0;
    }
    if (now < next) return;
    next = now + 1.6;
    for (const { bar, text, usual, swing } of meters) {
      const load = Math.max(1, Math.round(usual + (Math.random() - 0.4) * swing));
      bar.style.setProperty('--level', String(load / 100));
      text.textContent = say.percent(load);
    }
  });
  const arrive = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    arrive.disconnect();
    section.classList.add('on');
    since = -1;
    setTimeout(() => { next = 0; }, 2200);
  // Con las dos primeras a la vista ya empieza: en un móvil no caben las cuatro.
  }, { threshold: 0.4 });
  arrive.observe($('ul', section));
  $('.pipo', section).addEventListener('click', () => pipo.play('react', { loops: 1, then: () => pipo.play('idle') }));
}
