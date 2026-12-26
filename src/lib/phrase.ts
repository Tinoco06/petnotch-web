type Lang = 'en' | 'es';
/** Entiende un recordatorio escrito como se dice: "call Ana tomorrow at 9", "llamar a Ana mañana a las 9". */
export interface Phrase { text: string; date: Date | null; repeat: '' | 'daily' | 'weekdays' | 'weekly' }

/** Cómo se dice cada cosa en cada idioma. Lo que se hace con ello es igual en los dos. */
const grammar = {
  en: {
    locale: 'en-US',
    days: ['sundays?', 'mondays?', 'tuesdays?', 'wednesdays?', 'thursdays?', 'fridays?', 'saturdays?'],
    everyNamed: 'every ', named: '(?:on |next )?',
    daily: /\b(?:every day|daily)\b/i, weekdays: /\b(?:on weekdays|every weekday)\b/i, weekly: /\bevery week\b/i,
    soon: /\bin (\d+|an?|half an) ?(seconds?|secs?|s|minutes?|mins?|m|hours?|h)\b/i, half: /half/i,
    word: /\b(?:at )?(noon|midnight)\b/i, noon: /noon/i,
    clocks: [/\bat (\d{1,2})(?::(\d{2}))? ?(am|pm)?\b/i, /\b(\d{1,2})(?::(\d{2}))? ?(am|pm)\b/i],
    after: /^$/, late: /pm/i,
    dayAfter: /\bthe day after tomorrow\b/i, tomorrow: /\btomorrow\b/i, tonight: /\btonight\b/i, today: /\btoday\b/i,
    start: /^ ?(?:remind me to|to) /i, end: /^$/,
    nothing: 'Reminder', words: { today: 'Today', tomorrow: 'Tomorrow', daily: 'every day', weekdays: 'on weekdays', weekly: 'every week' },
  },
  es: {
    locale: 'es-419',
    days: ['domingos?', 'lunes', 'martes', 'mi[eé]rcoles', 'jueves', 'viernes', 's[aá]bados?'],
    everyNamed: '(?:cada|todos los) ', named: '(?:(?:el|este|el pr[oó]ximo) )?',
    daily: /\b(?:cada d[ií]a|todos los d[ií]as|a diario|diariamente)\b/i, weekdays: /\b(?:entre semana|de lunes a viernes)\b/i, weekly: /\b(?:cada semana|todas las semanas)\b/i,
    soon: /\b(?:en|dentro de) (\d+|una?|media) ?(segundos?|seg|s|minutos?|mins?|m|horas?|h)\b/i, half: /media/i,
    word: /\b(?:al? )?(mediod[ií]a|medianoche)\b/i, noon: /mediod/i,
    clocks: [/\ba las? (\d{1,2})(?::(\d{2}))? ?(a\. ?m\.?|p\. ?m\.?|am\b|pm\b|de la mañana|de la tarde|de la noche)?/i, /\b(\d{1,2})(?::(\d{2}))? ?(a\. ?m\.?|p\. ?m\.?|am\b|pm\b)/i],
    after: /\bpor la (?:mañana|tarde|noche)\b/i, late: /^p\.? ?m|tarde|noche/i,
    dayAfter: /\bpasado mañana\b/i, tomorrow: /\bmañana\b/i, tonight: /\besta noche\b/i, today: /\bhoy\b/i,
    start: /^ ?(?:recu[eé]rdame(?: que)?|acu[eé]rdame de|recordarme|recordar) /i, end: / (?:a las?|al|para|el|la|los|las|de|en|este|esta) ?$/i,
    nothing: 'Recordatorio', words: { today: 'Hoy', tomorrow: 'Mañana', daily: 'cada día', weekdays: 'entre semana', weekly: 'cada semana' },
  },
} as const;

export function understand(input: string, lang: Lang = 'en', now = new Date()): Phrase {
  const g = grammar[lang], names = g.days.join('|');
  const indexOf = (name: string) => g.days.findIndex((day) => new RegExp(`^${day}$`, 'i').test(name));
  let rest = ` ${input.trim()} `;
  const take = (pattern: RegExp) => {
    const match = rest.match(pattern);
    if (match) rest = rest.replace(match[0], ' ');
    return match;
  };

  let repeat: Phrase['repeat'] = '';
  let weekday: number | undefined;
  const weekly = take(new RegExp(`\\b${g.everyNamed}(${names})\\b`, 'i'));
  if (weekly) [repeat, weekday] = ['weekly', indexOf(weekly[1])];
  else if (take(g.daily)) repeat = 'daily';
  else if (take(g.weekdays)) repeat = 'weekdays';
  else if (take(g.weekly)) repeat = 'weekly';

  const soon = take(g.soon);
  if (soon) {
    const amount = g.half.test(soon[1]) ? 0.5 : Number(soon[1]) || 1;
    const unit = /^s/i.test(soon[2]) ? 1 : /^m/i.test(soon[2]) ? 60 : 3600;
    return { text: tidy(rest, lang), date: new Date(now.getTime() + amount * unit * 1000), repeat };
  }

  let time: { hour: number; minute: number; isExact: boolean } | undefined;
  const word = take(g.word);
  const clock = word ? null : take(g.clocks[0]) ?? take(g.clocks[1]);
  // "Mañana por la tarde a las 5": dice de qué mitad del día se habla.
  const part = take(g.after)?.[0];
  if (word) time = { hour: g.noon.test(word[1]) ? 12 : 0, minute: 0, isExact: true };
  if (clock && Number(clock[1]) < 24) {
    const half = clock[3] ?? part, hour = Number(clock[1]);
    time = { hour: half ? fullHour(hour, half, g.late) : hour, minute: Number(clock[2] ?? 0), isExact: Boolean(half) || hour > 12 };
  }

  let day: Date | undefined;
  if (take(g.dayAfter)) day = shift(now, 2);
  else if (take(g.tomorrow)) day = shift(now, 1);
  else if (take(g.tonight)) {
    day = now;
    // "Tonight at 9" son las nueve de la noche, se escriba a la hora que se escriba.
    time = !time ? { hour: 20, minute: 0, isExact: true } : time.isExact || time.hour > 11 ? time : { ...time, hour: time.hour + 12, isExact: true };
  } else if (take(g.today)) day = now;
  const named = weekday === undefined ? take(new RegExp(`\\b${g.named}(${names})\\b`, 'i')) : null;
  if (named) weekday = indexOf(named[1]);
  if (weekday !== undefined) day = shift(now, (weekday - now.getDay() + 7) % 7);

  if (!day && !time && !repeat) return { text: tidy(rest, lang), date: null, repeat };
  time ??= { hour: /tarde/i.test(part ?? '') ? 16 : /noche/i.test(part ?? '') ? 20 : 9, minute: 0, isExact: true };
  const date = new Date(day ?? now);
  date.setHours(time.hour, time.minute, 0, 0);
  // "At 5" a las tres de la tarde son las cinco de la tarde. Lo que se repite, a la hora tal cual.
  if (date <= now && !time.isExact && !repeat && time.hour < 12) date.setHours(time.hour + 12);
  if (date <= now) date.setDate(date.getDate() + (weekday === undefined ? 1 : 7));
  if (repeat === 'weekdays') while (date.getDay() % 6 === 0) date.setDate(date.getDate() + 1);
  return { text: tidy(rest, lang), date, repeat };
}

/** "Tomorrow, 9:00 AM · every week" */
export function describe(date: Date, repeat: Phrase['repeat'] = '', lang: Lang = 'en', now = new Date()) {
  const { locale, words } = grammar[lang];
  const time = date.toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit', hour12: true });
  const distance = Math.round((startOf(date) - startOf(now)) / 86_400_000);
  const day = distance === 0 ? words.today : distance === 1 ? words.tomorrow : capital(date.toLocaleDateString(locale, { weekday: 'short', month: 'short', day: 'numeric' }));
  return `${day}, ${time}${repeat ? ` · ${words[repeat]}` : ''}`;
}

/** De doce horas a veinticuatro. Las doce de la noche son las cero; las de la mañana, mediodía. */
function fullHour(hour: number, half: string, late: RegExp) {
  if (hour > 12) return hour;
  if (hour === 12 && /mañana|noche/i.test(half)) return /noche/i.test(half) ? 0 : 12;
  return (hour % 12) + (late.test(half) ? 12 : 0);
}

const startOf = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
const shift = (date: Date, amount: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);
const capital = (text: string) => text[0].toUpperCase() + text.slice(1);

/** Sin las palabras que solo servían para la hora, y con mayúscula al principio. */
function tidy(text: string, lang: Lang) {
  const { start, end, nothing } = grammar[lang];
  let clean = text.replace(/\s+/g, ' ').replace(start, ' ');
  // Pueden quedar varias seguidas: «para el» lunes.
  for (let i = 0; i < 3; i++) clean = clean.replace(end, ' ');
  clean = clean.trim().replace(/[,.]$/, '');
  return clean ? capital(clean) : nothing;
}
