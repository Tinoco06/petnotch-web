import { gsap } from 'gsap';
import { Sprite } from '../lib/sprite';
import { whileVisible } from '../lib/ticker';
import { $, island, moves, passing, standIn } from './stage';
import { lighter } from './words';

/** Windows. Al bajar sube el volumen: la línea se llena, alguien anda por ella y la isla dice cuánto. */
export function line() {
  const top = island;
  if (!moves || !top) return;
  const section = $('.tide'), way = $('.way', section);
  const walker = new Sprite('tango', $('.walker .sprite', section));
  standIn(walker);
  const state = { level: 0 };
  let shown = 0, moved = -1, now = 0;
  // El texto se enciende al paso de la línea.
  const read = lighter($('p', section));
  read(0);

  whileVisible(section, (_, time) => {
    now = time;
    walker.play(now - moved < 0.18 ? 'walk' : 'idle');
    walker.tick(now);
  });
  const draw = () => {
    const { level } = state;
    if (level === shown) return;
    walker.element.style.scale = level < shown ? '-1 1' : '';
    moved = now;
    // De paso, camino de otra sección, no avisa. Y habla en pasos de uno por ciento, no en cada fotograma.
    if (story.scrollTrigger!.isActive && !passing() && Math.round(level * 100) !== Math.round(shown * 100)) top.setVolume(level);
    shown = level;
    way.style.setProperty('--level', String(level));
    read(level * 1.2);
  };
  const story = gsap.timeline({ onUpdate: draw, scrollTrigger: { trigger: section, start: 'top 30%', end: 'bottom bottom', scrub: 0.3 } });
  story.to(state, { level: 1, duration: 1, ease: 'none' }).to({}, { duration: 0.15 });
}
