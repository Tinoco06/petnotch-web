import { Sprite } from '../lib/sprite';
import { whileVisible } from '../lib/ticker';
import { $, $$, moves, standIn } from './stage';

/** Windows. Los medidores se llenan al llegar y luego se mueven un poco, como los de verdad. Solo mientras se ven. */
export function computer() {
  const section = $('.computer'), pipo = new Sprite('pipo', $('.pipo .sprite', section));
  standIn(pipo);
  if (!moves) return;
  const [processor, , graphics, disk] = $$('li', section).map((row) => ({ bar: $('i > i', row), text: $('span', row) }));
  const meters = [{ ...processor, usual: 16, swing: 14 }, { ...graphics, usual: 12, swing: 8 }, { ...disk, usual: 3, swing: 5 }];
  let next = Infinity;

  whileVisible(section, (_, now) => {
    pipo.tick(now);
    if (now < next) return;
    next = now + 1.6;
    for (const { bar, text, usual, swing } of meters) {
      const load = Math.max(1, Math.round(usual + (Math.random() - 0.4) * swing));
      bar.style.setProperty('--level', String(load / 100));
      text.textContent = `${load}%`;
    }
  });
  const arrive = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    arrive.disconnect();
    section.classList.add('on');
    setTimeout(() => { next = 0; }, 2200);
  }, { threshold: 0.6 });
  arrive.observe($('ul', section));
  $('.pipo', section).addEventListener('click', () => pipo.play('react', { loops: 1, then: () => pipo.play('idle') }));
}
