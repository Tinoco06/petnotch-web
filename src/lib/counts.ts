/** Una cuenta. `end`: cuándo acaba; `from`: desde cuándo cuenta; `left`: lo que marca en pausa. */
export interface Count { end?: number; from?: number; left?: number }

export const second = 1000;
export const minute = 60 * second;

export const isPaused = (count?: Count) => count?.left !== undefined;
export const valueOf = (count: Count, now = Date.now()) => count.left ?? (count.end !== undefined ? Math.max(0, count.end - now) : now - count.from!);

/** "18:17". Lo que falta va hacia arriba: mientras quede algo, no pone cero. */
export function precise(count: Count) {
  const total = count.from === undefined ? Math.ceil(valueOf(count) / second) : Math.floor(valueOf(count) / second);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

/** Solo lleva segundos en el último minuto, o en el primero de un cronómetro. */
export function short(count: Count) {
  const value = valueOf(count);
  if (value <= minute) return precise(count);
  return `${count.from === undefined ? Math.ceil(value / minute) : Math.floor(value / minute)} min`;
}

/** Cuánto falta para que cambie el segundo que se lee. */
export const untilNextSecond = (count: Count, now = Date.now()) => (count.end !== undefined ? (count.end - now) % second || second : second - ((now - count.from!) % second));

export function toggle<C extends Count>(count: C, now = Date.now()): C {
  if (!isPaused(count)) return { ...count, left: valueOf(count, now), end: undefined };
  return count.from !== undefined ? { ...count, from: now - count.left!, left: undefined } : { ...count, end: now + count.left!, left: undefined };
}
