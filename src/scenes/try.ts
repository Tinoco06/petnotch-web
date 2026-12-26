import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Playground, type Lid } from '../lib/playground';
import { Sprite } from '../lib/sprite';
import { whileVisible } from '../lib/ticker';
import { nudge } from './hero';
import { $, $$, cast, companion, front, moves, onArrive, onMove, passing } from './stage';

/** En horizontal, el portátil se agranda entero. En vertical empieza apaisado y se estira hasta ser la pantalla del móvil. */
const wide = '(min-width: 900px) and (min-height: 620px)', tall = '(max-width: 899px) and (min-height: 560px)';

/** Las mascotas saltan del hero al portátil, su pantalla crece hasta ser la página y lo de arriba se abre dentro. */
export function tryIt() {
  const section = $('.try'), stay = $('.stay', section), mac = $('.mac'), demo = $('.demo'), play = $('.play');
  const taskbar = section.querySelector<HTMLElement>('.taskbar');

  for (const button of $$('[data-do]', demo)) button.addEventListener('click', () => front.show(button.dataset.do!, true));

  // En Mac, el botón de grabar es también el de parar.
  $('.top').addEventListener('recording', (event) => {
    const isOn = (event as CustomEvent<boolean>).detail, recorder = $('[data-do="record"]', demo), label = $('span', recorder);
    recorder.dataset.start ??= label.textContent!;
    recorder.classList.toggle('on', isOn);
    label.textContent = (isOn ? recorder.dataset.stop : recorder.dataset.start)!;
  });

  const copy = new Sprite(companion.pet, $('.mini-pet .sprite'));
  onMove((arrives) => copy.wear(arrives));
  if (!moves) return;

  const isWide = matchMedia(wide), isTall = matchMedia(tall);

  /** Cómo está el portátil al empezar. Se lee del CSS: las medidas solo están en Try.astro. */
  function measure() {
    mac.style.cssText = demo.style.cssText = '';
    const style = getComputedStyle(mac), W = section.clientWidth, H = stay.clientHeight;
    const bezel = parseFloat(style.getPropertyValue('--bezel')), round = parseFloat(style.getPropertyValue('--round')) || 12;
    const { a: scale, f: y } = new DOMMatrix(style.transform);
    // Lo que se ve de la pantalla, sin escalar: entera en horizontal; en vertical, un trozo apaisado.
    const seen = isWide.matches ? H : W * 0.625;
    return { W, H, scale, y, seen, bezel, round, bar: taskbar?.offsetHeight ?? 0 };
  }

  function lid(): Lid {
    if (isWide.matches || isTall.matches) {
      const { W, scale, y, bezel } = measure(), half = (W * scale) / 2 + bezel * scale;
      return { left: W / 2 - half, right: W / 2 + half, y: y - bezel * scale };
    }
    const box = $('.lid').getBoundingClientRect(), own = play.getBoundingClientRect();
    return { left: box.left - own.left, right: box.right - own.left, y: box.top - own.top };
  }

  /** Solo si se empieza por arriba y no se viene de la otra página. Si no, ya están jugando. */
  const hasEntrance = scrollY < 40 && !document.documentElement.classList.contains('seen');
  const playground = new Playground(play, cast, lid(), hasEntrance);
  const words = nudge(playground, play);
  const game = whileVisible(play, (dt, now) => { playground.tick(dt, now); words.touch(now); }, '280px');
  onMove((arrives, leaves) => playground.swap(arrives, leaves));
  ScrollTrigger.addEventListener('refreshInit', () => playground.resize(lid()));
  ScrollTrigger.addEventListener('refresh', words.measure);

  // Al cargar: entran corriendo, a quien vive arriba se le cae la pelota, rebota en el título y van todas a por ella.
  const free = () => $('h1').classList.add('free');
  if (hasEntrance) {
    playground.enter(1.35);
    setTimeout(() => companion.toy(), 1250);
    setTimeout(() => {
      free();
      const from = companion.box.getBoundingClientRect(), floor = play.getBoundingClientRect();
      playground.drop(from.left + from.width * 0.7 - floor.left, Math.max(0, floor.top - from.bottom));
    }, 1800);
  } else free();

  // Saltan todas al portátil, detrás de la pelota.
  gsap.to(playground, { fall: 1, ease: 'none', scrollTrigger: { trigger: section, start: 'top 86%', end: 'top 24%', scrub: 0.4 } });

  gsap.matchMedia().add({ isWide: wide, isTall: tall }, () => {
    const top = $('.top'), screen = { grown: 0 }, opensAt = isWide.matches ? 0.06 : 0.14;
    let size = measure(), height = innerHeight, start = 0, place: 'page' | 'away' | 'mac' = 'page', hasOpened = false;
    let trigger: ScrollTrigger | undefined;

    /** El notch, o la isla, es uno. Se va de arriba, y al quedarse quieto el portátil aparece dentro de él y crece con él. */
    const draw = () => {
      const { grown } = screen, { H } = size, ahead = start - scrollY;
      const scale = size.scale + (1 - size.scale) * grown, y = size.y * (1 - grown);
      const move = grown === 1 ? 'none' : `translate3d(0, ${y}px, 0) scale(${scale})`;
      mac.style.transform = demo.style.transform = move;
      if (isTall.matches) {
        const seen = size.seen + (H - size.seen) * grown;
        mac.style.setProperty('--h', `${seen}px`);
        // De la demo se ve lo que cabe en la pantalla del portátil, y en Windows, sobre la barra de tareas.
        demo.style.clipPath = grown === 1 ? 'none' : `inset(0 0 ${Math.max(0, H - seen) + size.bar}px 0)`;
        demo.style.opacity = String(Math.min(1, Math.max(0, (grown - 0.05) * 7)));
      }
      mac.style.setProperty('--round', `${size.round * Math.min(1, (1 - grown) * 3)}px`);
      playground.lift = size.y - size.bezel * size.scale - (y - size.bezel * scale);
      playground.spread = scale / size.scale;
      // Ya han salido por arriba, con la tapa.
      play.classList.toggle('gone', grown > 0.9);
      game.pause(grown > 0.9);

      // De paso se queda arriba, en su sitio: es lo único quieto mientras corre la página.
      const next = passing() || grown === 1 ? 'page' : ahead <= 0 || grown > 0.001 ? 'mac' : ahead < 0.66 * height ? 'away' : 'page';
      // Solo se ve moverse al irse y al volver. Dentro del portátil cambia de sitio sin que se note.
      if (next !== place) top.style.transition = passing() || (next !== 'mac' && place !== 'mac') ? 'transform 320ms cubic-bezier(0.23, 1, 0.32, 1)' : 'none';
      place = next;
      top.style.transform = place === 'page' ? 'none' : place === 'away' ? 'translate3d(0, -80px, 0)' : `translate3d(0, ${Math.max(ahead, 0) + y}px, 0) scale(${scale})`;
      mac.classList.toggle('empty', place === 'mac' || grown === 1);

      // Solo si se está aquí, y no de paso.
      const shouldOpen = !passing() && place !== 'away' && grown > opensAt && Boolean(trigger?.isActive);
      if (shouldOpen !== hasOpened) {
        hasOpened = shouldOpen;
        if (shouldOpen) front.open('now', true); else front.close();
      }
    };

    const story = gsap.timeline({
      onUpdate: draw,
      scrollTrigger: {
        trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.4,
        onRefresh: (self) => { trigger = self; size = measure(); height = innerHeight; start = self.start; draw(); },
        // Tras un salto, la animación llega tarde a una sección que ya no se ve: se da por terminada.
        onLeave: (self) => { self.getTween()?.progress(1); draw(); },
        onLeaveBack: (self) => { if (screen.grown > 0.5) self.getTween()?.progress(1); draw(); },
      },
    });
    story.to(screen, { grown: 1, duration: 1, ease: 'power1.inOut' }).to({}, { duration: 0.5 });
    ScrollTrigger.create({ trigger: section, start: 'top bottom', end: 'top top', onUpdate: draw, onToggle: draw });
    const forget = onArrive(draw);

    // «Try it here» lleva al final, no al principio: la pantalla crece por el camino.
    const end = () => story.scrollTrigger!.end - 4;
    const go = (event: Event) => { event.preventDefault(); gsap.to(window, { scrollTo: { y: end(), autoKill: true }, duration: 1.7, ease: 'power2.inOut' }); };
    const links = $$('a[href="#demo"]');
    for (const link of links) link.addEventListener('click', go);
    const focus = (event: FocusEvent) => { if (screen.grown < 1 && (event.target as Element).matches(':focus-visible')) scrollTo({ top: end() }); };
    demo.addEventListener('focusin', focus);

    return () => {
      forget();
      for (const link of links) link.removeEventListener('click', go);
      demo.removeEventListener('focusin', focus);
      mac.style.cssText = demo.style.cssText = '';
      top.style.transform = '';
      mac.classList.remove('empty');
      play.classList.remove('gone');
      playground.lift = 0;
      playground.spread = 1;
      game.pause(false);
    };
  });

  // Para probarlo en el navegador.
  if (import.meta.env.DEV) Object.assign(window, { playground });
}
