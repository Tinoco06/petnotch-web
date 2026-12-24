/** Un solo bucle para todo lo que se mueve. Se para cuando no queda nadie; con la pestaña oculta, lo para el navegador. */
export type Job = (dt: number, now: number) => void;

const jobs = new Set<Job>();
let id = 0;
let last = 0;

function frame(time: number) {
  // Tras una pausa, el salto sería enorme y la pelota atravesaría el suelo.
  const dt = Math.min((time - last) / 1000, 1 / 20);
  last = time;
  for (const job of [...jobs]) job(dt, time / 1000);
  id = jobs.size ? requestAnimationFrame(frame) : 0;
}

export function start(job: Job) {
  jobs.add(job);
  if (id) return;
  last = performance.now();
  id = requestAnimationFrame(frame);
}

export const stop = (job: Job) => void jobs.delete(job);

/** Trabaja solo mientras el elemento está a la vista. `pause` lo para también a la vista, si no hace falta. */
export function whileVisible(element: Element, job: Job, margin = '80px') {
  let isVisible = false, isPaused = false;
  const settle = () => (isVisible && !isPaused ? start(job) : stop(job));
  new IntersectionObserver(([entry]) => { isVisible = entry.isIntersecting; settle(); }, { rootMargin: margin }).observe(element);
  return { pause(value: boolean) { if (value !== isPaused) { isPaused = value; settle(); } } };
}
