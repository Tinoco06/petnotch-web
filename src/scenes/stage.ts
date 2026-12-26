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
