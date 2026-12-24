import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Sprite } from '../lib/sprite';
import { whileVisible } from '../lib/ticker';
import { $, $$, cast, companion, moves, onMove } from './stage';

/** El final de la página: se van durmiendo. */
export function night() {
  const scene = $('.night');
  const sleepers = $$('.beds .sprite', scene).map((element, i) => new Sprite(cast[i], element));
  onMove(() => sleepers.forEach((sprite, i) => { if (sprite.pet !== cast[i]) { sprite.wear(cast[i]); if (!moves) sprite.hold('sleep', 2); } }));

  if (moves) {
    // Anochece al llegar.
    scene.classList.add('day');
    const dusk = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { dusk.disconnect(); scene.classList.remove('day'); } }, { threshold: 0.35 });
    dusk.observe(scene);
    /** Cuántas duermen ya. Se van durmiendo una a una al llegar al final, y se despiertan al subir. */
    let asleep = 0;
    whileVisible(scene, (_, now) => { for (const sprite of sleepers) sprite.tick(now); });
    ScrollTrigger.create({
      // Desde que asoman hasta el final de la página, que no es mucho.
      trigger: $('.beds', scene), start: 'top bottom-=70', end: 'max',
      onUpdate: ({ progress }) => {
        const next = Math.min(4, Math.floor(progress * 4.6));
        if (next === asleep) return;
        asleep = next;
        sleepers.forEach((sprite, i) => sprite.play(i < asleep ? 'sleep' : 'idle'));
        companion.quiet(asleep === 4);
      },
    });
  } else for (const sprite of sleepers) sprite.hold('sleep', 2);
}
