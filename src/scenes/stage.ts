import { gsap } from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Companion } from '../lib/companion';
import type { Front } from '../lib/front';
import { Island } from '../lib/island';
import { EdgeLight } from '../lib/light';
import { Notch } from '../lib/notch';
import type { PetId, Sprite } from '../lib/sprite';
import { start } from '../lib/ticker';
import type { Os } from '../texts';
import { homes } from '../texts/homes';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

export const $ = <E extends Element = HTMLElement>(selector: string, within: ParentNode = document) => within.querySelector<E>(selector)!;
export const $$ = <E extends Element = HTMLElement>(selector: string, within: ParentNode = document) => [...within.querySelectorAll<E>(selector)];

/** `false` con Reducir movimiento: poses quietas, y nada depende del scroll. */
export const moves = document.documentElement.classList.contains('moves');
export const os = document.documentElement.dataset.os as Os;

export const companion = new Companion($('.beside'), homes[os].lives);

// Uno de los dos, según la página. Las escenas que sirven para ambas usan `front`.
export const light = os === 'mac' ? new EdgeLight($<SVGElement>('.light'), !moves) : undefined;
export const notch = light && new Notch($('.notch'), companion, light);
export const island = os === 'windows' ? new Island($('.island'), companion) : undefined;
export const front = (notch ?? island) as Front;

if (moves) start(companion.tick);

/** Quienes no viven arriba juegan en el hero y duermen al final. */
export const cast: PetId[] = [...homes[os].plays];

/** De camino a una sección elegida en el menú. Lo que hay por medio pasa de largo: ni se abre ni avisa. */
let isPassing = false;
const arrivals = new Set<() => void>();
export const passing = () => isPassing;
export function pass(is: boolean) {
  if (is === isPassing) return;
  isPassing = is;
  document.documentElement.classList.toggle('passes', is);
  if (!is) for (const listener of [...arrivals]) listener();
}
/** Al llegar, cada escena mira si le toca. Devuelve cómo dejar de mirar. */
export function onArrive(listener: () => void) {
  arrivals.add(listener);
  return () => void arrivals.delete(listener);
}

/** La primera vez que se llega a algo. De paso no cuenta. */
export function whenSeen(element: Element, threshold: number, begin: () => void) {
  let isSeen = false;
  const look = () => {
    if (!isSeen || isPassing) return;
    observer.disconnect();
    forget();
    begin();
  };
  const observer = new IntersectionObserver(([entry]) => { isSeen = entry.isIntersecting; look(); }, { threshold });
  const forget = onArrive(look);
  observer.observe(element);
}

type Move = (arrives: PetId, leaves: PetId) => void;
const listeners: Move[] = [];
export const onMove = (listener: Move) => void listeners.push(listener);

/** Cambia quién vive arriba, en toda la página. */
export function move(arrives: PetId) {
  const leaves = companion.pet;
  cast[cast.indexOf(arrives)] = leaves;
  companion.wear(arrives);
  island?.refit();
  for (const listener of listeners) listener(arrives, leaves);
}

/** Si a quien está en una sección le toca vivir arriba, le sustituye quien baja: nadie sale dos veces. */
export function standIn(sprite: Sprite) {
  onMove((arrives, leaves) => { if (sprite.pet === arrives) sprite.wear(leaves); });
}
