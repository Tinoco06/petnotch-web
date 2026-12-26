import type { TaskKind } from '../lib/notch';
import { Sprite } from '../lib/sprite';
import { whileVisible } from '../lib/ticker';
import { $, $$, moves, notch, standIn } from './stage';

const wait = (time: number) => new Promise((done) => setTimeout(done, time));

/** Mac. Se escribe una orden, trabaja, acaba, y el notch lo cuenta. */
export function tasks() {
  const top = notch;
  if (!top) return;
  const section = $('.tasks'), lines = $$('.out', section), buttons = $$('[data-task]', section);
  const pipo = new Sprite('pipo', $('.pipo .sprite', section));
  standIn(pipo);
  if (moves) whileVisible(section, (_, now) => pipo.tick(now));
  else pipo.hold('react', 1);
  const cheer = (clip: string, loops: number) => { if (moves) pipo.play(clip, { loops, then: () => pipo.play('idle') }); };
  const verdict = $('.verdict', section);
  /** La orden, lo que hace y cómo acaba. */
  const runs: Record<TaskKind, string[]> = JSON.parse($('.terminal', section).dataset.runs!);
  if (moves) verdict.classList.add('off');
  let turn = 0;

  async function run(kind: TaskKind, isAsked = true) {
    const own = ++turn, [command, work, end] = runs[kind];
    for (const button of buttons) button.classList.toggle('on', button.dataset.task === kind);
    if (moves) {
      verdict.classList.add('off');
      pipo.play('idle');
      for (const line of lines) line.classList.add('off');
      lines[0].classList.remove('off');
      for (let i = 0; i <= command.length; i++) {
        lines[0].textContent = command.slice(0, i);
        await wait(26);
        if (own !== turn) return;
      }
      await wait(180);
      if (own !== turn) return;
      lines[1].textContent = work;
      lines[1].classList.remove('off');
      await wait(1000);
      if (own !== turn) return;
    }
    [command, work, end].forEach((words, i) => { lines[i].textContent = words; lines[i].classList.remove('off'); });
    verdict.dataset.kind = kind;
    verdict.classList.remove('off');
    // La primera vez va sola: no le quita el panel a quien lo esté usando.
    if (isAsked) top!.hush();
    top!.task(kind);
    if (kind === 'done') cheer('dance', 3); else cheer('react', 1);
  }

  for (const button of buttons) button.addEventListener('click', () => void run(button.dataset.task as TaskKind));
  $('.pipo', section).addEventListener('click', () => cheer('react', 1));

  const first = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    first.disconnect();
    if (turn === 0) void run('done', false);
  }, { threshold: 0.85 });
  first.observe($('.terminal', section));
}
