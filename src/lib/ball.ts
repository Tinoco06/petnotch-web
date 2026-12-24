/** La pelota. Pura física: ni pantalla ni relojes. Distancias en puntos; `y` crece hacia arriba y el suelo es 0.
 *  `pull`, la gravedad, va con el tamaño de los dibujos: así juegan igual en un móvil que en una pantalla grande. */
export interface Ball { x: number; y: number; vx: number; vy: number }

export const pullOf = (px: number) => 230 * px;
const bounce = 0.62;
const rest = 0.06; // si el bote dura menos que esto, se queda en el suelo

export function step(ball: Ball, dt: number, width: number, radius: number, pull: number) {
  ball.vy -= pull * dt;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  if (ball.y <= 0) {
    ball.y = 0;
    ball.vy = -ball.vy * bounce;
    if (ball.vy < rest * pull) ball.vy = 0;
    ball.vx *= ball.vy ? 0.86 : 1 - Math.min(1, 1.6 * dt);
  }
  if (ball.x < radius || ball.x > width - radius) {
    ball.x = Math.min(Math.max(ball.x, radius), width - radius);
    ball.vx *= -0.7;
  }
}

/** La velocidad para que caiga justo en `to`, a su altura, pasado ese tiempo. */
export function toss(from: { x: number; y: number }, to: { x: number; y: number }, seconds: number, pull: number) {
  return { vx: (to.x - from.x) / seconds, vy: (to.y - from.y) / seconds + (pull * seconds) / 2 };
}

/** Lo que puede tardar un pase sin subir más de esa altura. */
export const longest = (height: number, pull: number) => Math.sqrt((8 * height) / pull);

export const isStill = (ball: Ball) => ball.y === 0 && ball.vy === 0 && Math.abs(ball.vx) < 12;
