import { canvasOf, Sprite, type PetId } from '../lib/sprite';
import { whileVisible } from '../lib/ticker';
import { texts } from '../texts';
import { $, $$, companion, front, move, moves, os } from './stage';

/** La pared: el color claro de cada una, y así ninguna de las otras se camufla. */
const rooms: Record<PetId, string> = { milo: '#f7ddb5', coco: '#f5d3d6', pipo: '#d9e1f2', nori: '#e3edf5', tango: '#ffd8c4' };

/** Elegir quién vive arriba: sube de un salto, y la que estaba baja a su sitio. */
export function pets() {
  const section = $('.pets'), room = $('.room', section), paint = $('.paint', section);
  const homes = $$('[data-pet]', section).map((button) => ({
    button, pet: button.dataset.pet as PetId, spot: $('.spot', button), sprite: new Sprite(button.dataset.pet as PetId, $('.sprite', button)),
  }));
  let isMoving = false;

  if (moves) whileVisible(section, (_, now) => { for (const { sprite } of homes) sprite.tick(now); });

  /** Vuela de un sitio a otro dando un salto, y cambia de tamaño por el camino. */
  async function fly(pet: PetId, from: DOMRect, to: DOMRect, clip: string) {
    const flyer = document.createElement('div'), sprite = new Sprite(pet), [width] = canvasOf(pet);
    flyer.className = 'flyer';
    flyer.style.setProperty('--px', `${from.width / width}px`);
    flyer.append(sprite.element);
    document.body.append(flyer);
    sprite.hold(clip, 1);
    const time = 620, scale = to.width / from.width, isUp = to.top < from.top;
    // Al subir coge impulso; al bajar, cae.
    const vertical = isUp ? 'cubic-bezier(0.15, 0.75, 0.35, 1)' : 'cubic-bezier(0.55, 0, 0.85, 0.5)';
    const across = flyer.animate({ transform: [`translateX(${from.left}px)`, `translateX(${to.left}px)`] }, { duration: time, easing: 'cubic-bezier(0.45, 0.05, 0.55, 0.95)', fill: 'both' });
    sprite.element.animate({ transform: [`translateY(${from.top}px) scale(1)`, `translateY(${to.top}px) scale(${scale})`] }, { duration: time, easing: vertical, fill: 'both' });
    await across.finished;
    flyer.remove();
  }

  async function choose(home: (typeof homes)[number]) {
    if (isMoving) return;
    if (home.pet === companion.pet) return companion.react();
    isMoving = true;
    front.close();
    const leaving = homes.find(({ pet }) => pet === companion.pet)!, [arrives, leaves] = [home.pet, leaving.pet];
    for (const { button } of homes) button.setAttribute('aria-pressed', String(button === home.button));
    $('[data-t="spoken"]').textContent = `${home.button.dataset.name} ${texts[os].pets.moved}`;

    if (moves) {
      companion.settle();
      const here = home.sprite.element.getBoundingClientRect(), there = leaving.sprite.element.getBoundingClientRect(), up = companion.sprite.element.getBoundingClientRect();
      companion.box.style.visibility = leaving.sprite.element.style.visibility = 'hidden';
      repaint(rooms[arrives], here);
      // Lo que mide la que sube, arriba: a su tamaño, no al de la que se va.
      const size = up.width / canvasOf(leaves)[0];
      const landing = new DOMRect(up.left, up.bottom - canvasOf(arrives)[1] * size, canvasOf(arrives)[0] * size, canvasOf(arrives)[1] * size);
      await Promise.all([fly(arrives, here, landing, 'react'), fly(leaves, up, there, 'react')]);
      companion.box.style.visibility = leaving.sprite.element.style.visibility = '';
      leaving.sprite.play('react', { loops: 1, then: () => leaving.sprite.play('idle') });
    } else section.style.setProperty('--room', rooms[arrives]);
    move(arrives);
    isMoving = false;
  }

  /** El color nuevo se extiende desde donde estaba la elegida. */
  function repaint(color: string, from: DOMRect) {
    const own = room.getBoundingClientRect();
    if (getComputedStyle(paint).display === 'none') return section.style.setProperty('--room', color);
    const x = from.left + from.width / 2 - own.left, y = from.top + from.height / 2 - own.top;
    const far = Math.hypot(Math.max(x, own.width - x), Math.max(y, own.height - y));
    paint.style.background = color;
    const wave = paint.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] }, { duration: 720, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' });
    void wave.finished.then(() => section.style.setProperty('--room', color));
  }

  for (const home of homes) {
    home.button.addEventListener('click', () => void choose(home));
    const greet = () => { if (moves) home.sprite.play('react', { loops: 1, then: () => home.sprite.play('idle') }); };
    home.button.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') greet(); });
  }

  // Siguen el cursor con la mirada, como la de verdad.
  if (moves) section.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    for (const { sprite, spot } of homes) {
      const box = spot.getBoundingClientRect();
      sprite.element.style.scale = event.clientX < box.left + box.width / 2 ? '-1 1' : '';
    }
  });
}
