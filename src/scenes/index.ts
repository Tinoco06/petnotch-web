import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { preload } from '../lib/sprite';
import { charge } from './charge';
import { computer } from './computer';
import { focus } from './focus';
import { install } from './install';
import { line } from './line';
import { more } from './more';
import { night } from './night';
import { pets } from './pets';
import { facts } from './private';
import { change } from './switch';
import { tasks } from './tasks';
import { travel } from './travel';
import { tryIt } from './try';
import { words } from './words';

declare global { interface Window { arrival: false | Promise<void>; isAlive?: boolean } }
window.isAlive = true;
// Se empieza con la página ya a la vista. Y si se está pasando de la otra, al llegar: con un cambio a mitad, el navegador se lo salta.
await window.arrival;

// En el orden de la página: cada escena mide a partir de la anterior. Hay secciones que solo están en una de las dos.
const scenes: [string, () => void][] = [
  ['.try', tryIt], ['.charge', charge], ['.tide', line], ['.focus', focus], ['.tasks', tasks], ['.computer', computer],
  ['section.more', more], ['.pets', pets], ['.private', facts], ['.install', install], ['.night', night],
];
for (const [selector, start] of scenes) if (document.querySelector(selector)) start();
words();
change();
travel();

preload();
// Si cambia «Reducir movimiento», cambian también las medidas: se empieza de nuevo.
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => location.reload());
addEventListener('load', () => ScrollTrigger.refresh());
// Al abrir una pregunta, o con otro tamaño de letra, la página mide otra cosa.
let settled = 0;
new ResizeObserver(() => { clearTimeout(settled); settled = window.setTimeout(() => ScrollTrigger.refresh(), 200); }).observe(document.querySelector('main')!);
