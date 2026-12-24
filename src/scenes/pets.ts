import { canvasOf, Sprite, type PetId } from '../lib/sprite';
import { start, stop, whileVisible } from '../lib/ticker';
import { texts } from '../texts';
import { $, $$, companion, front, move, moves, os } from './stage';

/** La pared: el color claro de cada una, y así ninguna de las otras se camufla. */
const rooms: Record<PetId, string> = { milo: '#f7ddb5', coco: '#f5d3d6', pipo: '#d9e1f2', nori: '#e3edf5', tango: '#ffd8c4' };
const wait = (time: number) => new Promise((done) => setTimeout(done, time));

/** Elegir quién vive arriba: sube de un salto, y la que estaba baja a su sitio. */
export function pets() {
  const section = $('.pets'), room = $('.room', section), paint = $('.paint', section), list = $('ul', section);
  const homes = $$('[data-pet]', section).map((button) => ({
    button, pet: button.dataset.pet as PetId, spot: $('.spot', button), sprite: new Sprite(button.dataset.pet as PetId, $('.sprite', button)),
  }));
  type Home = (typeof homes)[number];
  const resident = () => homes.find(({ pet }) => pet === companion.pet)!;
  let isMoving = false;
  /** Lo que se ha pulsado con otra en el aire. Manda lo último. */
  let next: Home | undefined;
  /** Quien vive arriba ha bajado un momento a saludar. */
  let isVisiting = false;

  section.style.setProperty('--room', rooms[companion.pet]);
  if (moves) whileVisible(section, (_, now) => { for (const { sprite } of homes) sprite.tick(now); });

  /** Vuela de un sitio a otro dando un salto, y cambia de tamaño por el camino. */
  async function fly(pet: PetId, from: DOMRect, to: DOMRect) {
    const flyer = document.createElement('div'), sprite = new Sprite(pet), [width] = canvasOf(pet);
    flyer.className = 'flyer';
    flyer.style.setProperty('--px', `${from.width / width}px`);
    flyer.append(sprite.element);
    document.body.append(flyer);
    sprite.hold('react', 1);
    const time = 620, scale = to.width / from.width, isUp = to.top < from.top;
    // Al subir coge impulso; al bajar, cae.
    const vertical = isUp ? 'cubic-bezier(0.15, 0.75, 0.35, 1)' : 'cubic-bezier(0.55, 0, 0.85, 0.5)';
    const across = flyer.animate({ transform: [`translateX(${from.left}px)`, `translateX(${to.left}px)`] }, { duration: time, easing: 'cubic-bezier(0.45, 0.05, 0.55, 0.95)', fill: 'both' });
    const along = sprite.element.animate({ transform: [`translateY(${from.top}px) scale(1)`, `translateY(${to.top}px) scale(${scale})`] }, { duration: time, easing: vertical, fill: 'both' });
    // Arriba todo está quieto, pero su sitio va con la página: si se mueve mientras vuela, la acompaña.
    const top = scrollY, left = list.scrollLeft;
    const follow = () => {
      const progress = along.effect!.getComputedTiming().progress ?? 1, share = isUp ? 1 - progress : progress;
      flyer.style.translate = `${(left - list.scrollLeft) * share}px ${(top - scrollY) * share}px`;
    };
    start(follow);
    await across.finished;
    stop(follow);
    flyer.remove();
  }

  const spotOf = ({ sprite }: Home) => sprite.element.getBoundingClientRect();
  /** Dónde aterriza arriba, a su tamaño y no al de la que está. */
  function perchOf(pet: PetId) {
    const box = companion.sprite.element.getBoundingClientRect(), size = box.width / canvasOf(companion.pet)[0], [width, height] = canvasOf(pet);
    return new DOMRect(box.left, box.bottom - height * size, width * size, height * size);
  }
  const hide = (element: HTMLElement, isHidden: boolean) => { element.style.visibility = isHidden ? 'hidden' : ''; };
  const greet = ({ sprite }: Home) => sprite.play('react', { loops: 1, then: () => sprite.play('idle') });

  async function goUp(home: Home) {
    const from = spotOf(home), to = perchOf(home.pet);
    hide(home.sprite.element, true);
    await fly(home.pet, from, to);
    hide(home.sprite.element, false);
  }
  async function comeDown(home: Home) {
    const from = companion.sprite.element.getBoundingClientRect();
    hide(companion.box, true);
    hide(home.sprite.element, true);
    await fly(home.pet, from, spotOf(home));
    hide(home.sprite.element, false);
    home.button.classList.add('visits');
    greet(home);
  }

  /** Ha aterrizado. @returns si sale otra, la que se pulsó mientras tanto */
  function land() {
    const home = next;
    next = undefined;
    isMoving = false;
    if (!home || home.pet === companion.pet) return false;
    void choose(home);
    return true;
  }

  /** La primera vez que se llega, baja a saludar y vuelve a subir. Así se entiende dónde está, y adónde irá la que elijas. */
  async function visit() {
    if (isMoving || isVisiting) return;
    const home = resident();
    isMoving = true;
    front.close();
    companion.settle();
    await comeDown(home);
    isVisiting = true;
    if (land()) return;
    await wait(1500);
    if (!isVisiting || isMoving) return;
    isMoving = true;
    await back(home);
    land();
  }
  async function back(home: Home) {
    home.button.classList.remove('visits');
    await goUp(home);
    hide(companion.box, false);
    companion.react();
    isVisiting = false;
  }

  async function choose(home: Home) {
    if (isMoving) { next = home; return; }
    if (home.pet === companion.pet) {
      if (!isVisiting) return companion.react();
      isMoving = true;
      await back(home);
      land();
      return;
    }
    isMoving = true;
    front.close();
    const leaving = resident();
    for (const { button } of homes) button.setAttribute('aria-pressed', String(button === home.button));
    $('[data-t="spoken"]').textContent = `${home.button.dataset.name} ${texts[os].pets.moved}`;
    if (moves) {
      companion.settle();
      repaint(rooms[home.pet], spotOf(home));
      // Si estaba abajo saludando, se queda; si no, baja mientras la otra sube.
      const trips = [goUp(home)];
      if (!isVisiting) trips.push(comeDown(leaving));
      await Promise.all(trips);
      leaving.button.classList.remove('visits');
      hide(companion.box, false);
      isVisiting = false;
      navigator.vibrate?.(12);
    } else section.style.setProperty('--room', rooms[home.pet]);
    move(home.pet);
    land();
  }

  /** El color nuevo se extiende desde donde estaba la elegida. */
  function repaint(color: string, from: DOMRect) {
    const own = room.getBoundingClientRect();
    const x = from.left + from.width / 2 - own.left, y = from.top + from.height / 2 - own.top;
    const far = Math.hypot(Math.max(x, own.width - x), Math.max(y, own.height - y));
    paint.style.background = color;
    const wave = paint.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] }, { duration: 720, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' });
    void wave.finished.then(() => section.style.setProperty('--room', color));
  }

  for (const home of homes) {
    home.button.addEventListener('click', () => void choose(home));
    home.button.addEventListener('pointerenter', (event) => { if (moves && event.pointerType === 'mouse') greet(home); });
  }

  // En el móvil se pasan con el dedo. La del centro juega, y los puntos dicen por cuál vas.
  const dots = $$('.dots i', section), centre = (home: Home) => { const box = home.button.closest('li')!; return box.offsetLeft + box.offsetWidth / 2 - list.clientWidth / 2; };
  let shown = -1;
  const settle = () => {
    const middle = list.scrollLeft, next = homes.reduce((best, home, i) => (Math.abs(centre(home) - middle) < Math.abs(centre(homes[best]) - middle) ? i : best), 0);
    if (next === shown) return;
    shown = next;
    dots.forEach((dot, i) => dot.classList.toggle('on', i === next));
    homes.forEach(({ button }, i) => button.closest('li')!.classList.toggle('here', i === next));
    const { sprite } = homes[next];
    if (moves) sprite.play('play', { loops: 2, then: () => sprite.play('idle') });
  };
  if (list.scrollWidth > list.clientWidth) list.scrollLeft = centre(resident());
  list.addEventListener('scroll', settle, { passive: true });
  settle();

  if (!moves) return;
  const arrive = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    arrive.disconnect();
    void visit();
  }, { threshold: 0.6 });
  arrive.observe(list);

  // Siguen el cursor con la mirada, como la de verdad.
  section.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    for (const { sprite, spot } of homes) {
      const box = spot.getBoundingClientRect();
      sprite.element.style.scale = event.clientX < box.left + box.width / 2 ? '-1 1' : '';
    }
  });
}
