import { gsap } from 'gsap';
import { $, light, moves, notch, onArrive, passing } from './stage';
import { lighter } from './words';

/** Mac. El conector entra, la luz sube por el borde y, al llegar al notch, se enciende el rayo. Todo, con el scroll. */
export function charge() {
  const edge = light, top = notch;
  if (!moves || !edge || !top) return;
  const section = $('.charge'), led = $('.led', section), state = { light: 0 };
  // El texto se enciende con la luz: es lo que está cargando.
  const read = lighter($('p', section));
  let isPlugged = false;
  const draw = () => {
    const isFull = state.light > 0.999;
    // De paso, camino de otra sección, ni se enciende ni avisa.
    const isHere = story.scrollTrigger!.isActive && !passing();
    if (isFull !== isPlugged) {
      isPlugged = isFull;
      if (isFull && isHere) void edge.drain();
      if (isFull) top.plugged(isHere); else top.unplugged();
    }
    if (!isPlugged || !isHere) edge.progress = isHere ? state.light : 0;
    led.classList.toggle('on', state.light > 0);
    read(state.light * 1.15);
  };
  read(0);
  const story = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: draw, scrollTrigger: { trigger: section, start: 'top 45%', end: 'bottom bottom', scrub: 0.3 } });
  story
    .fromTo($('.plug', section), { x: 260 }, { x: 0, duration: 1, ease: 'power2.inOut' })
    .to(state, { light: 1, duration: 1.5 }, '+=0.05')
    .to({}, { duration: 0.8 });
  onArrive(draw);
}
