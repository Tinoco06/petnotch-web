import { isStill, longest, pullOf, step, toss, type Ball } from './ball';
import { canvasOf, clipsOf, Sprite, type PetId } from './sprite';

/** Cómo juega cada una. `reach`: a qué distancia de su centro tiene la pelota, en píxeles del dibujo. */
const manners: Partial<Record<PetId, { reach: number; height: number; hasBall: boolean; clip: string; toss: number }>> = {
  // Estas llevan la pelota pintada en su clip de jugar: la suelta se esconde mientras tanto.
  milo: { reach: 13, height: 11, hasBall: true, clip: 'play', toss: 4 },
  coco: { reach: 13, height: 11, hasBall: true, clip: 'play', toss: 4 },
  pipo: { reach: 11, height: 13, hasBall: true, clip: 'play', toss: 4 },
  // Nori la cabecea y Tango la hace botar sobre las pinzas.
  nori: { reach: 6, height: 16, hasBall: false, clip: 'jump', toss: 2 },
  tango: { reach: 0, height: 15, hasBall: false, clip: 'play', toss: 5 },
};

/** El borde de arriba del MacBook, desde la esquina de `root`. */
export interface Lid { left: number; right: number; y: number }

type Mood = 'enter' | 'idle' | 'walk' | 'chase' | 'wait' | 'hold' | 'cheer';

interface Actor {
  id: PetId;
  box: HTMLElement;
  sprite: Sprite;
  /** Su sitio, de 0 a 1. Vuelve a él después de cada carrera. */
  home: number;
  x: number;
  y: number;
  vy: number;
  face: 1 | -1;
  mood: Mood;
  goal: number;
  until: number;
  /** En qué fotograma suelta la pelota. */
  release: number;
  /** A qué velocidad entra. */
  rate: number;
}

const between = (low: number, high: number) => low + Math.random() * (high - low);
const clamp = (value: number, low: number, high: number) => Math.min(Math.max(value, low), high);

/**
 * Las mascotas jugando a pasarse la pelota. El suelo es el borde superior de `root`, y `y` crece hacia arriba.
 *
 * Al bajar la página saltan al MacBook: `fall` va de 0 a 1 con el scroll. El juego sigue igual mientras tanto.
 */
export class Playground {
  private actors: Actor[];
  private ball: Ball = { x: 0, y: 0, vx: 0, vy: 0 };
  private ballBox: HTMLElement;
  private holder?: Actor;
  private chaser?: Actor;
  private last?: Actor;
  private restUntil = 0;
  private now = 0;

  private px = 6;
  private width = 0;
  /** Dónde pueden estar en cada suelo. */
  private wide = { left: 0, right: 0 };
  private lid: Lid = { left: 0, right: 0, y: 0 };
  private onLid = false;

  /** Cuánto han bajado, y cuánto ha crecido el MacBook. Los pone el scroll. */
  fall = 0;
  lift = 0;
  spread = 1;

  private drag?: { id: number; dx: number; dy: number; trail: { x: number; y: number; t: number }[] };

  /** @param waits no hay pelota hasta que alguien la suelte con `drop` */
  constructor(private root: HTMLElement, pets: PetId[], lid: Lid, waits = false) {
    const homes = [0.13, 0.37, 0.63, 0.87];
    this.actors = pets.map((id, i) => {
      const box = document.createElement('div');
      box.className = 'actor pet-box';
      box.style.setProperty('view-transition-name', `pet-${id}`);
      const sprite = new Sprite(id);
      box.append(sprite.element);
      root.append(box);
      box.addEventListener('pointerdown', (event) => { event.preventDefault(); this.poke(this.actors[i]); });
      return { id, box, sprite, home: homes[i], x: 0, y: 0, vy: 0, face: i < 2 ? 1 : -1, mood: 'idle', goal: 0, until: 0, release: 0, rate: 0 };
    });
    this.ballBox = root.querySelector('.ball')!;
    this.ballBox.hidden = false;
    root.classList.add('on');
    this.resize(lid);
    for (const actor of this.actors) actor.x = this.homeOf(actor);
    this.listen();
    if (waits) {
      this.restUntil = Infinity;
      this.ballBox.hidden = true;
      this.draw();
      return;
    }
    // Empieza con la pelota en el aire: Coco se la acaba de lanzar a Pipo.
    const [, coco, pipo] = this.actors;
    Object.assign(this.ball, { x: this.hand(coco).x, y: this.hand(coco).y });
    this.last = coco;
    this.throwTo(pipo);
    // Ya en su sitio, sin esperar a la primera vuelta del bucle: si no, se ven un instante en la esquina.
    this.draw();
  }

  /** Llegan corriendo desde fuera, dos por cada lado, y todas a la vez. */
  enter(seconds: number) {
    for (const [i, actor] of this.actors.entries()) {
      const half = (canvasOf(actor.id)[0] * this.px) / 2, isLeft = i < 2;
      actor.x = isLeft ? -half : this.width + half;
      actor.goal = this.homeOf(actor);
      actor.rate = Math.abs(actor.goal - actor.x) / seconds;
      actor.mood = 'enter';
      const hasRun = actor.sprite.has('run');
      actor.sprite.play(hasRun ? 'run' : 'walk', { speed: hasRun ? 1.3 : 2.6 });
    }
    this.draw();
  }

  /** Dónde está la pelota, desde la esquina de `root`, y hacia dónde va. Nada si la lleva alguien. */
  get thrown() { return this.ballBox.hidden || this.holder ? undefined : { ...this.at, vx: this.ball.vx, vy: this.ball.vy }; }
  private at = { x: 0, y: 0 };

  /** Alguien de fuera suelta la pelota ahí. Bota una vez antes de que vayan a por ella. */
  drop(x: number, y: number) {
    const wait = longest(y / 4, this.pull) + 0.25;
    this.chaser = this.holder = this.last = undefined;
    this.ballBox.hidden = false;
    Object.assign(this.ball, { x, y, vx: -18 * this.px, vy: 0 });
    this.restUntil = this.now + wait;
    for (const actor of this.actors) this.settle(actor, wait);
  }

  resize(lid: Lid) {
    this.px = parseFloat(getComputedStyle(this.root).getPropertyValue('--px')) || 6;
    const before = this.width;
    this.width = this.root.clientWidth;
    const margin = Math.min(this.width * 0.02, 24);
    this.wide = { left: margin, right: this.width - margin };
    this.lid = lid;
    if (before && before !== this.width) for (const thing of [...this.actors, this.ball]) thing.x *= this.width / before;
  }

  /** Una se va a vivir junto al notch y la que estaba ocupa su sitio en el juego. */
  swap(leaves: PetId, arrives: PetId) {
    const actor = this.actors.find((other) => other.id === leaves);
    if (!actor) return;
    if (this.holder === actor) this.pass(actor);
    if (this.chaser === actor) this.chaser = undefined;
    actor.id = arrives;
    actor.sprite.wear(arrives);
    actor.box.style.opacity = '';
    actor.box.style.setProperty('view-transition-name', `pet-${arrives}`);
    this.settle(actor, 0.5);
  }

  tick = (dt: number, now: number) => {
    this.now = now;
    this.changeFloor();
    if (!this.drag && !this.holder) this.roll(dt);
    this.think(now);
    for (const actor of this.actors) this.move(actor, dt, now);
    this.draw();
  };

  /** Rebota en los lados de donde esté: la página entera o la tapa. */
  private roll(dt: number) {
    const { left, right } = this.onLid ? this.lid : { left: 0, right: this.width };
    this.ball.x -= left;
    step(this.ball, dt, right - left, 3 * this.px, this.pull);
    this.ball.x += left;
  }

  // MARK: El juego

  private think(now: number) {
    const { ball, holder, chaser } = this;
    if (holder) {
      if (!manners[holder.id]!.hasBall) this.balance(holder, now);
      if (holder.sprite.step >= holder.release) this.pass(holder);
      return;
    }
    if (this.drag || now < this.restUntil) return;
    if (chaser) {
      const hand = this.hand(chaser);
      const isNear = Math.abs(ball.x - hand.x) < 7 * this.px && ball.y < hand.y + 5 * this.px;
      if (isNear && ball.vy <= 0) return this.take(chaser, now);
      // Se le ha escapado: a por ella.
      if (chaser.mood === 'wait' && ball.y < 4 * this.px && ball.vy <= 0) this.run(chaser);
      return;
    }
    if (ball.vy > 0 && ball.y > 0) return;
    const free = this.actors.filter((actor) => actor.mood !== 'hold' && !this.isGone(actor));
    const nearest = free.sort((a, b) => this.cost(a) - this.cost(b))[0];
    if (nearest) this.run(nearest);
  }

  private cost = (actor: Actor) => Math.abs(actor.x - this.ball.x) + (actor === this.last ? 0.35 * this.width : 0);

  private run(actor: Actor) {
    this.chaser = actor;
    actor.mood = 'chase';
    const hasRun = actor.sprite.has('run');
    actor.sprite.play(hasRun ? 'run' : 'walk', { speed: hasRun ? 1 : 2.2 });
  }

  private take(actor: Actor, now: number) {
    const { clip, hasBall, toss: frame } = manners[actor.id]!;
    this.chaser = undefined;
    this.holder = actor;
    actor.mood = 'hold';
    actor.until = now;
    actor.sprite.play(clip);
    // A veces se entretiene una vuelta más.
    actor.release = frame + (hasBall && Math.random() < 0.4 ? clipsOf(actor.id)[clip].frames : 0);
    if (hasBall) this.ballBox.hidden = true;
  }

  /** La lleva encima quien no la tiene pintada. */
  private balance(actor: Actor, now: number) {
    const hand = this.hand(actor), time = now - actor.until;
    const hop = actor.id === 'tango' ? Math.abs(Math.sin(time * 6.5)) * 9 * this.px : actor.y;
    Object.assign(this.ball, { x: this.ball.x + (hand.x - this.ball.x) * 0.35, y: hand.y + hop, vx: 0, vy: 0 });
  }

  private pass(actor: Actor) {
    const others = this.actors.filter((other) => other !== actor && !this.isGone(other));
    // Mejor a quien no se la acaba de dar.
    const next = others.filter((other) => other !== this.last);
    const to = (next.length ? next : others)[Math.floor(Math.random() * (next.length || others.length))];
    Object.assign(this.ball, this.hand(actor));
    this.ballBox.hidden = false;
    this.holder = undefined;
    this.last = actor;
    this.settle(actor, 0.5);
    if (to) this.throwTo(to);
  }

  private get pull() { return pullOf(this.px); }

  private throwTo(actor: Actor, seconds?: number) {
    actor.face = this.ball.x < actor.x ? -1 : 1;
    actor.mood = 'wait';
    actor.sprite.play('idle');
    const hand = this.hand(actor), distance = Math.abs(hand.x - this.ball.x);
    const { left, right } = this.onLid ? this.lid : this.wide;
    const x = clamp(hand.x, left + 4 * this.px, right - 4 * this.px);
    // Sin llegar a tapar el texto de arriba.
    const time = seconds ?? clamp(distance / (100 * this.px), 0.5, longest(16 * this.px, this.pull));
    Object.assign(this.ball, toss(this.ball, { x, y: hand.y * 0.8 }, time, this.pull));
    this.chaser = actor;
  }

  /** Dónde tiene, o espera, la pelota. */
  private hand(actor: Actor) {
    const { reach, height } = manners[actor.id]!;
    return { x: actor.x + actor.face * reach * this.px, y: actor.y + height * this.px };
  }

  /** Un clic: da un salto y se le escapa la pelota. */
  private poke(actor: Actor) {
    if (this.holder === actor) this.pass(actor);
    actor.mood = 'cheer';
    actor.until = this.now + 1;
    actor.sprite.play('react', { loops: 1 });
    if (actor.y === 0) actor.vy = 66 * this.px;
    if (this.chaser === actor) this.chaser = undefined;
  }

  private settle(actor: Actor, wait: number) {
    actor.mood = 'idle';
    actor.until = this.now + wait;
    actor.sprite.play('idle');
  }

  // MARK: Cada una

  private move(actor: Actor, dt: number, now: number) {
    actor.sprite.tick(now);
    actor.vy -= this.pull * dt;
    actor.y = Math.max(0, actor.y + actor.vy * dt);
    if (actor.y === 0) actor.vy = 0;

    const speed = (clipsOf(actor.id).walk.speed ?? 14) * this.px;
    switch (actor.mood) {
      case 'chase': {
        const side = this.ball.x < actor.x ? -1 : 1;
        const target = this.ball.x - side * manners[actor.id]!.reach * this.px;
        if (Math.abs(target - actor.x) > 3) this.walk(actor, target, speed * 3.1, dt);
        else actor.face = side;
        break;
      }
      case 'enter':
        if (this.walk(actor, actor.goal, actor.rate, dt)) this.settle(actor, between(0.2, 0.9));
        break;
      case 'walk':
        if (this.walk(actor, actor.goal, speed, dt)) this.settle(actor, between(1, 3));
        break;
      case 'cheer':
        if (now > actor.until && actor.y === 0) this.settle(actor, between(0.4, 1.2));
        break;
      case 'wait':
        break;
      case 'idle':
        actor.face = this.focus() < actor.x ? -1 : 1;
        if (now > actor.until) this.potter(actor);
    }
  }

  /** Lo que mira quien no tiene nada que hacer. */
  private focus = () => (this.holder ? this.holder.x : this.ball.x);

  private potter(actor: Actor) {
    const home = this.homeOf(actor);
    if (Math.abs(actor.x - home) > 12 * this.px || Math.random() < 0.3) {
      actor.mood = 'walk';
      actor.goal = home + between(-9, 9) * this.px;
      actor.sprite.play('walk');
    } else if (Math.random() < 0.3) {
      actor.mood = 'cheer';
      actor.until = this.now + 1;
      actor.sprite.play(actor.sprite.has('curious') ? 'curious' : 'react', { loops: 1 });
      if (Math.random() < 0.5) actor.vy = 42 * this.px;
    } else {
      this.settle(actor, between(1.2, 3.2));
    }
  }

  /** @returns si ha llegado */
  private walk(actor: Actor, goal: number, speed: number, dt: number) {
    const { left, right } = this.onLid ? this.lid : this.wide;
    const half = (canvasOf(actor.id)[0] * this.px) / 2;
    const target = clamp(goal, left + half * 0.7, right - half * 0.7), distance = target - actor.x;
    const stride = speed * dt;
    if (Math.abs(distance) <= stride) { actor.x = target; return true; }
    actor.face = distance < 0 ? -1 : 1;
    actor.x += actor.face * stride;
    return false;
  }

  private homeOf(actor: Actor) {
    const { left, right } = this.onLid ? this.lid : this.wide;
    const home = this.onLid ? [0.5, 0.18, 0.52, 0.84][this.actors.indexOf(actor)] : actor.home;
    return left + home * (right - left);
  }

  // MARK: Dos suelos

  /** La primera se tira al azul de cabeza y desaparece: en la tapa solo caben tres. */
  private isGone = (actor: Actor) => actor === this.actors[0] && this.fall > 0.2;

  /** A mitad de la bajada, el juego pasa a medir con el suelo de llegada. Lo que se ve no salta. */
  private changeFloor() {
    const onLid = this.fall > 0.5;
    if (onLid === this.onLid) return;
    this.onLid = onLid;
    for (const thing of [...this.actors, this.ball]) thing.x = onLid ? this.toLid(thing.x) : this.toWide(thing.x);
    if (onLid && this.holder && this.isGone(this.holder)) this.pass(this.holder);
    if (onLid && this.chaser && this.isGone(this.chaser)) this.chaser = undefined;
  }

  private toLid = (x: number) => this.lid.left + (x / this.width) * (this.lid.right - this.lid.left);
  private toWide = (x: number) => ((x - this.lid.left) / (this.lid.right - this.lid.left)) * this.width;

  /** Cada una salta un poco después que la anterior. La pelota, primero. */
  private dropOf(index: number) { return clamp((this.fall - index * 0.09) / 0.6, 0, 1); }

  private place(x: number, y: number, drop: number) {
    const across = this.onLid ? x + (this.toWide(x) - x) * (1 - drop) : x + (this.toLid(x) - x) * drop;
    // Un salto: sube un poco y cae hasta la tapa.
    const down = this.lid.y * (2 * drop * drop - drop);
    const middle = this.width / 2;
    return { x: middle + (across - middle) * this.spread, y: down - y - this.lift };
  }

  private draw() {
    for (const [i, actor] of this.actors.entries()) {
      // La primera salta la última.
      const drop = this.dropOf(i || 4);
      const [w, h] = canvasOf(actor.id).map((size) => size * this.px);
      const { x, y } = this.place(actor.x, actor.y, drop);
      actor.box.style.transform = `translate3d(${Math.round(x - w / 2)}px, ${Math.round(y - h)}px, 0)`;
      actor.sprite.element.style.scale = actor.face < 0 ? '-1 1' : '';
      if (drop > 0 && drop < 1 && this.holder !== actor) {
        const [clip, frame] = ({ nori: ['jump', 2], coco: ['walk', 3], pipo: ['react', 1], tango: ['play', 1] } as Record<string, [string, number]>)[actor.id] ?? ['idle', 0];
        actor.sprite.hold(clip, frame);
      } else if (actor.sprite.clip.endsWith('quieto')) this.settle(actor, 0.2);
      if (i === 0) actor.box.style.opacity = String(clamp(1.5 - drop * 3, 0, 1));
    }
    const { x, y } = this.place(this.ball.x, this.ball.y, this.dropOf(0));
    this.at = { x, y: y - 3 * this.px };
    this.ballBox.style.transform = `translate3d(${Math.round(x - 3 * this.px)}px, ${Math.round(y - 6 * this.px)}px, 0)`;
  }

  // MARK: La pelota en la mano

  private listen() {
    const box = this.ballBox;
    const point = (event: PointerEvent) => {
      const own = this.root.getBoundingClientRect();
      const offset = this.place(this.ball.x, 0, this.dropOf(0)), plain = { x: this.ball.x, y: 0 };
      return { x: event.clientX - own.left - (offset.x - plain.x), y: own.top - event.clientY + offset.y };
    };
    box.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      box.setPointerCapture(event.pointerId);
      const at = point(event);
      this.drag = { id: event.pointerId, dx: this.ball.x - at.x, dy: this.ball.y - at.y, trail: [] };
      this.chaser = this.holder = undefined;
      for (const actor of this.actors) if (actor.mood !== 'idle') this.settle(actor, 0.4);
      box.classList.add('held');
    });
    box.addEventListener('pointermove', (event) => {
      if (event.pointerId !== this.drag?.id) return;
      const at = point(event);
      const { left, right } = this.onLid ? this.lid : { left: 0, right: this.width };
      this.ball.x = clamp(at.x + this.drag.dx, left + 3 * this.px, right - 3 * this.px);
      this.ball.y = Math.max(0, at.y + this.drag.dy);
      this.drag.trail = [...this.drag.trail.slice(-5), { x: this.ball.x, y: this.ball.y, t: event.timeStamp }];
    });
    const drop = (event: PointerEvent) => {
      if (event.pointerId !== this.drag?.id) return;
      const { trail } = this.drag, first = trail[0], end = trail.at(-1);
      this.drag = undefined;
      box.classList.remove('held');
      const time = first && end ? (end.t - first.t) / 1000 : 0;
      // Si se ha parado antes de soltarla, cae a plomo.
      const isFresh = end && event.timeStamp - end.t < 80 && time > 0;
      this.ball.vx = isFresh ? clamp((end.x - first.x) / time, -1900, 1900) : 0;
      this.ball.vy = isFresh ? clamp((end.y - first.y) / time, -1900, 1900) : 0;
      this.last = undefined;
      this.restUntil = this.now + 0.18;
    };
    box.addEventListener('pointerup', drop);
    box.addEventListener('pointercancel', drop);
  }

  /** Para las pruebas en el navegador. */
  get state() {
    return { ball: { ...this.ball, isStill: isStill(this.ball) }, holder: this.holder?.id, chaser: this.chaser?.id, moods: this.actors.map((a) => `${a.id} ${a.mood} ${Math.round(a.x)}`) };
  }
}
