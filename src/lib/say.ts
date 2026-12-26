import { demo as en } from '../texts/en/demo.ts';
import { demo as es } from '../texts/es/demo.ts';
import type { Lang } from '../texts/index.ts';

/** El idioma de esta página, y lo que dice la demo en él. Aquí solo entra eso: el resto de los textos ya está en la página. */
export const lang = document.documentElement.lang as Lang;
export const say = { en, es }[lang];
