import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Playground, type Lid } from '../lib/playground';
import { Sprite } from '../lib/sprite';
import { whileVisible } from '../lib/ticker';
import { texts } from '../texts';
import { $, $$, cast, companion, front, moves, onMove } from './stage';

/** Las mascotas saltan del hero al portátil, su pantalla crece hasta ser la página y lo de arriba se abre dentro. */
export function tryIt() {
  const section = $('.try'), mac = $('.mac'), demo = $('.demo'), play = $('.play');

  for (const button of $$('[data-do]', demo)) button.addEventListener('click', () => front.show(button.dataset.do!, true));

  // En Mac, el botón de grabar es también el de parar.
  $('.top').addEventListener('recording', (event) => {
    const isOn = (event as CustomEvent<boolean>).detail, { text, stop } = texts.mac.try.actions[5];
    const recorder = $('[data-do="record"]', demo);
    recorder.classList.toggle('on', isOn);
    $('span', recorder).textContent = isOn ? stop : text;
  });

  const copy = new Sprite(companion.pet, $('.mini-pet .sprite'));
  onMove((arrives) => copy.wear(arrives));

  /** En una pantalla grande el portátil empieza a la mitad y a un tercio de la altura. Las mismas cifras que Try.astro. */
  const small = { scale: 0.5, y: 0.31, bezel: 22, round: 30 };
  const isWide = matchMedia('(min-width: 900px) and (min-height: 620px)');

  function lid(): Lid {
    if (isWide.matches) {
      const half = (section.clientWidth * small.scale) / 2 + small.bezel * small.scale, middle = section.clientWidth / 2;
      return { left: middle - half, right: middle + half, y: small.y * innerHeight - small.bezel * small.scale };
    }
    const box = $('.lid').getBoundingClientRect(), own = play.getBoundingClientRect();
    return { left: box.left - own.left, right: box.right - own.left, y: box.top - own.top };
  }

  if (moves) {
    /** Solo si se empieza por arriba. Al recargar a mitad de página ya están jugando. */
    const hasEntrance = scrollY < 40;
    const playground = new Playground(play, cast, lid(), hasEntrance);
    const game = whileVisible(play, playground.tick, '280px');
    onMove((arrives, leaves) => playground.swap(arrives, leaves));
    ScrollTrigger.addEventListener('refresh', () => playground.resize(lid()));

    // Al llegar, a quien vive arriba se le cae la pelota, y las demás van a por ella.
    if (hasEntrance) {
      companion.toy();
      setTimeout(() => {
        const from = companion.box.getBoundingClientRect(), floor = play.getBoundingClientRect();
        playground.drop(from.left + from.width * 0.7 - floor.left, Math.max(0, floor.top - from.bottom));
      }, 650);
    }

    // Saltan todas al portátil, detrás de la pelota.
    gsap.to(playground, { fall: 1, ease: 'none', scrollTrigger: { trigger: section, start: 'top 86%', end: 'top 24%', scrub: 0.4 } });

    gsap.matchMedia().add('(min-width: 900px) and (min-height: 620px)', () => {
      const top = $('.top'), screen = { grown: 0 };
      let height = innerHeight, start = 0, place: 'page' | 'away' | 'mac' = 'page', hasOpened = false;
      let trigger: ScrollTrigger | undefined;

      /** El notch, o la isla, es uno. Se va de arriba, y al quedarse quieto el portátil aparece dentro de él y crece con él. */
      const draw = () => {
        const { grown } = screen, ahead = start - scrollY;
        const scale = small.scale + (1 - small.scale) * grown, y = small.y * height * (1 - grown);
        const transform = grown === 1 ? 'none' : `translate3d(0, ${y}px, 0) scale(${scale})`;
        mac.style.transform = demo.style.transform = transform;
        mac.style.setProperty('--round', `${small.round * Math.min(1, (1 - grown) * 3)}px`);
        playground.lift = (small.y * height - small.bezel * small.scale) - (y - small.bezel * scale);
        playground.spread = scale / small.scale;
        // Ya han salido por arriba, con la tapa.
        play.classList.toggle('gone', grown > 0.9);
        game.pause(grown > 0.9);

        const next = grown === 1 ? 'page' : ahead <= 0 || grown > 0.001 ? 'mac' : ahead < 0.66 * height ? 'away' : 'page';
        // Solo se ve moverse al irse y al volver. Dentro del portátil cambia de sitio sin que se note.
        if (next !== place) top.style.transition = next !== 'mac' && place !== 'mac' ? 'transform 320ms cubic-bezier(0.23, 1, 0.32, 1)' : 'none';
        place = next;
        top.style.transform = place === 'page' ? 'none' : place === 'away' ? 'translate3d(0, -70px, 0)' : `translate3d(0, ${Math.max(ahead, 0) + y}px, 0) scale(${scale})`;
        mac.classList.toggle('empty', place === 'mac' || grown === 1);

        // Solo si se está aquí: al pasar de largo por un enlace del menú, no.
        const shouldOpen = place !== 'away' && grown > 0.06 && Boolean(trigger?.isActive);
        if (shouldOpen !== hasOpened) {
          hasOpened = shouldOpen;
          if (shouldOpen) front.open('now', true); else front.close();
        }
      };

      const story = gsap.timeline({
        onUpdate: draw,
        scrollTrigger: {
          trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.4,
          onRefresh: (self) => { trigger = self; height = innerHeight; start = self.start; draw(); },
          // Tras un salto, la animación llega tarde a una sección que ya no se ve: se da por terminada.
          onLeave: (self) => { self.getTween()?.progress(1); draw(); },
          onLeaveBack: (self) => { if (screen.grown > 0.5) self.getTween()?.progress(1); draw(); },
        },
      });
      story.to(screen, { grown: 1, duration: 1, ease: 'power1.inOut' }).to({}, { duration: 0.5 });
      ScrollTrigger.create({ trigger: section, start: 'top bottom', end: 'top top', onUpdate: draw, onToggle: draw });

      // «Try it here» lleva al final, no al principio: la pantalla crece por el camino.
      const end = () => story.scrollTrigger!.end - 4;
      const go = (event: Event) => { event.preventDefault(); gsap.to(window, { scrollTo: { y: end(), autoKill: true }, duration: 1.7, ease: 'power2.inOut' }); };
      const links = $$('a[href="#demo"]');
      for (const link of links) link.addEventListener('click', go);
      const focus = (event: FocusEvent) => { if (screen.grown < 1 && (event.target as Element).matches(':focus-visible')) scrollTo({ top: end() }); };
      demo.addEventListener('focusin', focus);

      return () => {
        for (const link of links) link.removeEventListener('click', go);
        demo.removeEventListener('focusin', focus);
        mac.style.transform = demo.style.transform = top.style.transform = '';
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
}
