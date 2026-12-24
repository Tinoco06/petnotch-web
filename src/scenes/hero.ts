import type { Playground } from '../lib/playground';
import { $, $$ } from './stage';

/** La pelota empuja las palabras del título al pasar por ellas: al caer del notch, y cuando alguien la lanza. */
export function nudge(playground: Playground, floor: HTMLElement) {
  const title = $('h1');
  let words: { inner: HTMLElement; left: number; right: number; top: number; bottom: number; until: number }[] = [], ground = 0;

  const measure = () => {
    ground = floor.getBoundingClientRect().top + scrollY;
    words = $$('.word', title).map((word) => {
      const box = word.getBoundingClientRect();
      return { inner: word.firstElementChild as HTMLElement, left: box.left, right: box.right, top: box.top + scrollY + box.height * 0.2, bottom: box.bottom + scrollY - box.height * 0.2, until: 0 };
    });
  };
  /** Cada vez que se dibuja el juego. Compara números: no mide nada. */
  const touch = (now: number) => {
    const ball = playground.fall < 0.05 ? playground.thrown : undefined;
    if (!ball) return;
    const y = ground + ball.y;
    for (const word of words) {
      if (now < word.until || ball.x < word.left || ball.x > word.right || y < word.top || y > word.bottom) continue;
      word.until = now + 0.5;
      const push = ball.vy > 0 ? -0.16 : 0.13, turn = (ball.x < (word.left + word.right) / 2 ? -1 : 1) * Math.sign(push) * 4;
      word.inner.animate([
        { translate: '0 0', rotate: '0deg', easing: 'ease-out' },
        { translate: `0 ${push}em`, rotate: `${turn}deg`, offset: 0.16, easing: 'linear(0, 0.35, 0.86, 1.12, 1.14, 1.05, 0.98, 0.97, 0.99, 1)' },
        { translate: '0 0', rotate: '0deg' },
      ], { duration: 760 });
    }
  };
  return { measure, touch };
}
