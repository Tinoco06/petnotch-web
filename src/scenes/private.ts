import { gsap } from 'gsap';
import { $$, moves } from './stage';

/** Las frases se encienden al llegar a la altura de los ojos: de una en una, como se leen. */
export function facts() {
  if (!moves) return;
  for (const fact of $$('.private li')) {
    gsap.fromTo(fact, { opacity: 0.16 }, { opacity: 1, ease: 'none', scrollTrigger: { trigger: fact, start: 'top 88%', end: 'top 62%', scrub: true } });
  }
}
