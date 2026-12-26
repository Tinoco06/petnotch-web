import { Sprite, type PetId } from '../lib/sprite';
import { whileVisible } from '../lib/ticker';
import { $, companion, front, moves, onArrive, onMove, passing } from './stage';

/** Con esta sección arriba se abre la página de concentración, con un pomodoro a medias. Abajo duerme tu mascota. */
export function focus() {
  // Nori se perdería: el fondo es de su color.
  const sleeperOf = (pet: PetId) => (pet === 'nori' ? 'milo' : pet);
  const sleeper = new Sprite(sleeperOf(companion.pet), $('.focus .sprite'));
  const nap = () => (moves ? sleeper.play('sleep') : sleeper.hold('sleep', 2));
  nap();
  onMove((arrives) => { sleeper.wear(sleeperOf(arrives)); nap(); });
  if (moves) whileVisible($('.focus'), (_, now) => sleeper.tick(now));

  let isHere = false, isShown = false;
  const settle = () => {
    const shows = isHere && !passing();
    if (shows === isShown) return;
    isShown = shows;
    front.showFocus(shows);
  };
  new IntersectionObserver(([entry]) => { isHere = entry.isIntersecting; settle(); }, { rootMargin: '0px 0px -92% 0px' }).observe($('.focus .mark'));
  onArrive(settle);
}
