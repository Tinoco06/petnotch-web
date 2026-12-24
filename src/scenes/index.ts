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
import { tasks } from './tasks';
import { tryIt } from './try';

// En el orden de la página: cada escena mide a partir de la anterior. Hay secciones que solo están en una de las dos.
const scenes: [string, () => void][] = [
  ['.try', tryIt], ['.charge', charge], ['.tide', line], ['.focus', focus], ['.tasks', tasks], ['.computer', computer],
  ['section.more', more], ['.pets', pets], ['.install', install], ['.night', night],
];
for (const [selector, start] of scenes) if (document.querySelector(selector)) start();

preload();
// Si cambia «Reducir movimiento», cambian también las medidas: se empieza de nuevo.
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => location.reload());
addEventListener('load', () => ScrollTrigger.refresh());
// Al abrir una pregunta, o con otro tamaño de letra, la página mide otra cosa.
let settled = 0;
new ResizeObserver(() => { clearTimeout(settled); settled = window.setTimeout(() => ScrollTrigger.refresh(), 200); }).observe(document.querySelector('main')!);
