/** Entiende un recordatorio escrito como se dice, en inglés: "call Ana tomorrow at 9". */
export interface Phrase { text: string; date: Date | null; repeat: '' | 'every day' | 'on weekdays' | 'every week' }

const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const dayNames = days.join('|');

export function understand(input: string, now = new Date()): Phrase {
  let rest = ` ${input.trim()} `;
  const take = (pattern: RegExp) => {
    const match = rest.match(pattern);
    if (match) rest = rest.replace(match[0], ' ');
    return match;
  };

  let repeat: Phrase['repeat'] = '';
  let weekday: number | undefined;
  const weekly = take(new RegExp(`\\bevery (${dayNames})\\b`, 'i'));
  if (weekly) [repeat, weekday] = ['every week', days.indexOf(weekly[1].toLowerCase())];
  else if (take(/\b(every day|daily)\b/i)) repeat = 'every day';
  else if (take(/\b(on weekdays|every weekday)\b/i)) repeat = 'on weekdays';
  else if (take(/\bevery week\b/i)) repeat = 'every week';

  const soon = take(/\bin (\d+|an?|half an) ?(seconds?|secs?|s|minutes?|mins?|m|hours?|h)\b/i);
  if (soon) {
    const amount = /half/i.test(soon[1]) ? 0.5 : Number(soon[1]) || 1;
    const unit = /^s/i.test(soon[2]) ? 1 : /^m/i.test(soon[2]) ? 60 : 3600;
    return { text: tidy(rest), date: new Date(now.getTime() + amount * unit * 1000), repeat };
  }

  let time: { hour: number; minute: number; isExact: boolean } | undefined;
  const word = take(/\b(?:at )?(noon|midnight)\b/i);
  const clock = word ? null : take(/\bat (\d{1,2})(?::(\d{2}))? ?(am|pm)?\b/i) ?? take(/\b(\d{1,2})(?::(\d{2}))? ?(am|pm)\b/i);
  if (word) time = { hour: /noon/i.test(word[1]) ? 12 : 0, minute: 0, isExact: true };
  if (clock && Number(clock[1]) < 24) {
    const half = clock[3]?.toLowerCase();
    const hour = Number(clock[1]);
    time = { hour: half ? (hour % 12) + (half === 'pm' ? 12 : 0) : hour, minute: Number(clock[2] ?? 0), isExact: Boolean(half) || hour > 12 };
  }

  let day: Date | undefined;
  if (take(/\btomorrow\b/i)) day = shift(now, 1);
  else if (take(/\btonight\b/i)) [day, time] = [now, time ?? { hour: 20, minute: 0, isExact: true }];
  else if (take(/\btoday\b/i)) day = now;
  const named = weekday === undefined ? take(new RegExp(`\\b(?:on |next )?(${dayNames})\\b`, 'i')) : null;
  if (named) weekday = days.indexOf(named[1].toLowerCase());
  if (weekday !== undefined) day = shift(now, (weekday - now.getDay() + 7) % 7);

  if (!day && !time && !repeat) return { text: tidy(rest), date: null, repeat };
  time ??= { hour: 9, minute: 0, isExact: true };
  const date = new Date(day ?? now);
  date.setHours(time.hour, time.minute, 0, 0);
  // "At 5" a las tres de la tarde son las cinco de la tarde. Lo que se repite, a la hora tal cual.
  if (date <= now && !time.isExact && !repeat && time.hour < 12) date.setHours(time.hour + 12);
  if (date <= now) date.setDate(date.getDate() + (weekday === undefined ? 1 : 7));
  if (repeat === 'on weekdays') while (date.getDay() % 6 === 0) date.setDate(date.getDate() + 1);
  return { text: tidy(rest), date, repeat };
}

/** "Tomorrow, 9:00 AM · every week" */
export function describe(date: Date, repeat = '', now = new Date()) {
  const time = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  const distance = Math.round((startOf(date) - startOf(now)) / 86_400_000);
  const day = distance === 0 ? 'Today' : distance === 1 ? 'Tomorrow' : date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  return `${day}, ${time}${repeat ? ` · ${repeat}` : ''}`;
}

const startOf = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
const shift = (date: Date, amount: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);

function tidy(text: string) {
  const clean = text.replace(/\s+/g, ' ').replace(/^ ?(remind me to|to) /i, ' ').trim().replace(/[,.]$/, '');
  return clean ? clean[0].toUpperCase() + clean.slice(1) : 'Reminder';
}
