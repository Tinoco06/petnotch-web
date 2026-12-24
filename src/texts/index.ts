import { mac } from './mac';
import { windows } from './windows';

/** Todo lo que se lee en la web. Lo que promete, lo hace la app de ese sistema. */
export const texts = { mac, windows };
export type Os = keyof typeof texts;
export { links } from './links';

/** Lo que dicen las dos. */
export const shared = {
  menu: { does: 'What it does', pets: 'Pets', questions: 'Questions', github: 'GitHub', install: 'Install', label: 'Main menu', system: 'Your system', mac: 'Mac', windows: 'Windows' },
  moveIn: 'Move in',
  lines: {
    milo: 'A cat that naps between one game and the next.',
    coco: 'A dalmatian that never gets tired of the ball.',
    pipo: 'A penguin with a scarf, and quite a kick.',
    nori: 'A seal pup that slides on its belly when nobody is looking.',
    tango: 'A crab that dances with its claws up.',
  },
  footer: { night: 'Good night', made: 'Made by', art: 'Nori, Tango and the Windows version, by', license: 'MIT license' },
} as const;

/** Quién vive arriba en cada sistema, y quiénes juegan abajo. */
export const homes = {
  mac: { lives: 'milo', plays: ['nori', 'coco', 'pipo', 'tango'] },
  windows: { lives: 'nori', plays: ['milo', 'coco', 'pipo', 'tango'] },
} as const;
