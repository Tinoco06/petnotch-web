import { demo as demoEn } from './en/demo.ts';
import { mac as macEn } from './en/mac.ts';
import { shared as sharedEn } from './en/shared.ts';
import { windows as windowsEn } from './en/windows.ts';
import { demo as demoEs } from './es/demo.ts';
import { mac as macEs } from './es/mac.ts';
import { shared as sharedEs } from './es/shared.ts';
import { windows as windowsEs } from './es/windows.ts';

/** Todo lo que se lee en la web, en sus dos idiomas. Lo que promete, lo hace la app de ese sistema. */
export const texts = {
  en: { mac: macEn, windows: windowsEn, shared: sharedEn, demo: demoEn },
  es: { mac: macEs, windows: windowsEs, shared: sharedEs, demo: demoEs },
};
export type Lang = keyof typeof texts;
export type Os = 'mac' | 'windows';
/** Qué página es: lo que reciben casi todas las secciones. */
export interface Place { lang: Lang; os: Os }
export const langs: Lang[] = ['en', 'es'];
export { homes } from './homes.ts';
export { links, pages } from './links.ts';
