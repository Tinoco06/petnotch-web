import { say } from './say.ts';

// Datos inventados para la demo. Las obras son de dominio público; las carátulas, nuestras.
export const songs = [
  { title: 'Clair de lune', artist: 'Claude Debussy', back: '#282e48', front: '#f9e3c2' },
  { title: 'Gymnopédie No. 1', artist: 'Erik Satie', back: '#f3927b', front: '#282e48' },
  { title: say.swan, artist: 'Camille Saint-Saëns', back: '#4ac1c0', front: '#ffffff' },
];

export const cover = ({ back, front }: (typeof songs)[number]) =>
  `<svg viewBox="0 0 34 34" style="width:100%;height:100%"><path fill="${back}" d="M0 0h34v34H0z"/><circle cx="21" cy="13" r="6.5" fill="${front}"/></svg>`;

export const timeText = (date = new Date()) => date.toLocaleTimeString(say.locale, { hour: 'numeric', minute: '2-digit', hour12: true });
