import assert from 'node:assert/strict';
import test from 'node:test';
import { isStill, longest, pullOf, step, toss, type Ball } from '../src/lib/ball.ts';
import { current, live, post, Priority, type Notice } from '../src/lib/notices.ts';
import { describe, understand } from '../src/lib/phrase.ts';

// Un jueves a las tres y media de la tarde.
const now = new Date(2026, 11, 24, 15, 30);
const at = (day: number, hour: number, minute = 0) => new Date(2026, 11, day, hour, minute);

test('entiende un recordatorio como se dice', () => {
  const cases: [string, string, Date | null, string][] = [
    ['call Ana tomorrow at 9', 'Call Ana', at(25, 9), ''],
    ['water the plants every monday at 8 am', 'Water the plants', at(28, 8), 'weekly'],
    ['stretch in 10 min', 'Stretch', at(24, 15, 40), ''],
    ['remind me to take a break in half an hour', 'Take a break', at(24, 16), ''],
    ['leave at 5', 'Leave', at(24, 17), ''],
    ['lunch at noon', 'Lunch', at(25, 12), ''],
    ['stand up on weekdays at 10:30', 'Stand up', at(25, 10, 30), 'weekdays'],
    ['take the pill every day at 8', 'Take the pill', at(25, 8), 'daily'],
    ['dinner tonight at 9', 'Dinner', at(24, 21), ''],
    ['tomorrow at 9', 'Reminder', at(25, 9), ''],
    ['buy milk', 'Buy milk', null, ''],
  ];
  for (const [input, text, date, repeat] of cases) {
    const phrase = understand(input, 'en', now);
    assert.deepEqual([phrase.text, phrase.date?.getTime(), phrase.repeat], [text, date?.getTime(), repeat], input);
  }
  assert.equal(describe(at(25, 9), 'weekly', 'en', now), 'Tomorrow, 9:00 AM · every week');
  assert.equal(describe(at(28, 8), '', 'en', now), 'Mon, Dec 28, 8:00 AM');
});

test('y lo entiende igual en español', () => {
  const cases: [string, string, Date | null, string][] = [
    ['llamar a Ana mañana a las 9', 'Llamar a Ana', at(25, 9), ''],
    ['regar las plantas cada lunes a las 8 de la mañana', 'Regar las plantas', at(28, 8), 'weekly'],
    ['sacar la basura todos los sábados a las 7 pm', 'Sacar la basura', at(26, 19), 'weekly'],
    ['estirarme en 10 min', 'Estirarme', at(24, 15, 40), ''],
    ['recuérdame descansar dentro de media hora', 'Descansar', at(24, 16), ''],
    ['llamar en una hora', 'Llamar', at(24, 16, 30), ''],
    ['salir a las 5', 'Salir', at(24, 17), ''],
    ['comer a mediodía', 'Comer', at(25, 12), ''],
    ['cenar a las 8 de la noche', 'Cenar', at(24, 20), ''],
    ['cenar esta noche a las 9', 'Cenar', at(24, 21), ''],
    ['levantarme entre semana a las 10:30', 'Levantarme', at(25, 10, 30), 'weekdays'],
    ['tomar la pastilla todos los días a las 8', 'Tomar la pastilla', at(25, 8), 'daily'],
    ['ir al dentista el lunes', 'Ir al dentista', at(28, 9), ''],
    ['entregar el informe para el próximo miércoles a las 14:00', 'Entregar el informe', at(30, 14), ''],
    ['correr mañana por la tarde a las 5', 'Correr', at(25, 17), ''],
    ['pagar la luz pasado mañana', 'Pagar la luz', at(26, 9), ''],
    ['mañana a las 9', 'Recordatorio', at(25, 9), ''],
    ['comprar leche', 'Comprar leche', null, ''],
  ];
  for (const [input, text, date, repeat] of cases) {
    const phrase = understand(input, 'es', now);
    assert.deepEqual([phrase.text, phrase.date?.getTime(), phrase.repeat], [text, date?.getTime(), repeat], input);
  }
  // El espacio de «a. m.» no es siempre el mismo.
  const plain = (text: string) => text.replace(/\s/g, ' ');
  assert.equal(plain(describe(at(25, 9), 'weekly', 'es', now)), 'Mañana, 9:00 a.m. · cada semana');
  assert.equal(plain(describe(at(28, 8), '', 'es', now)), 'Lun, 28 dic, 8:00 a.m.');
});

test('en el notch gana lo importante, y a igualdad lo último', () => {
  const timer: Notice = { id: 'timer', priority: Priority.ongoing }, song: Notice = { id: 'song', priority: Priority.transient, ends: 5 };
  const low: Notice = { id: 'battery', priority: Priority.critical, ends: 4 };
  const list = post(post(post([], timer), song), low);
  assert.equal(current(list)?.id, 'battery');
  assert.equal(current(live(list, 4))?.id, 'song');
  assert.equal(current(live(list, 4), true)?.id, 'timer');
  assert.equal(current(live(list, 9))?.id, 'timer');
  assert.equal(post(list, song).length, 3);
  assert.equal(current([timer, { id: 'recording', priority: Priority.ongoing }])?.id, 'recording');
});

test('la pelota cae donde se lanza, no atraviesa el suelo y acaba parándose', () => {
  const from = { x: 200, y: 40 }, to = { x: 900, y: 40 };
  const pull = pullOf(7), ball: Ball = { ...from, ...toss(from, to, 1, pull) };
  for (let i = 0; i < 1000; i++) step(ball, 1 / 1000, 1440, 20, pull);
  assert.ok(Math.abs(ball.x - to.x) < 3 && Math.abs(ball.y - to.y) < 3, `${ball.x}, ${ball.y}`);
  for (let i = 0; i < 60 * 12; i++) {
    step(ball, 1 / 60, 1440, 20, pull);
    assert.ok(ball.y >= 0 && ball.x >= 20 && ball.x <= 1420);
  }
  assert.ok(isStill(ball));
});

test('un pase no sube más de lo que se le permite, con dibujos grandes o pequeños', () => {
  for (const px of [3, 7]) {
    const pull = pullOf(px), high = 23 * px, time = longest(high, pull);
    const ball: Ball = { x: 100, y: 0, ...toss({ x: 100, y: 0 }, { x: 300, y: 0 }, time, pull) };
    let top = 0;
    for (let i = 0; i < time * 1000 - 5; i++) { step(ball, 1 / 1000, 1440, 3 * px, pull); top = Math.max(top, ball.y); }
    assert.ok(Math.abs(top - high) < px, `${top} de ${high}`);
  }
});
