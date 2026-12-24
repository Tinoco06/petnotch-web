import { clipsOf, Sprite, type PetId } from './sprite';

const between = (low: number, high: number) => low + Math.random() * (high - low);

/** La mascota que vive junto al notch. Hace lo mismo que en la app: pasea, juega, se duerme y reacciona a lo que pasa. */
export class Companion {
  readonly sprite: Sprite;
  private x = 0;
  private goal = 0;
  private face = 1;
  private until = 0;
  private noticed = 0;
  private now = 0;
  private isQuiet = false;
  private mood: 'idle' | 'walk' | 'busy' | 'sleep' = 'idle';

  constructor(readonly box: HTMLElement, pet: PetId) {
    this.sprite = new Sprite(pet, box.querySelector<HTMLElement>('.sprite')!);
    // Dos seguidos juegan. No se usa `dblclick`: con el dedo no siempre llega.
    let last = -1000;
    box.addEventListener('click', ({ timeStamp }) => {
      if (timeStamp - last < 400) this.play('play', 2); else this.react();
      last = timeStamp;
    });
  }

  tick = (dt: number, now: number) => {
    this.now = now;
    this.noticed ||= now;
    this.until ||= now + 3;
    this.sprite.tick(now);
    if (this.mood === 'walk') {
      const stride = (clipsOf(this.sprite.pet).walk.speed ?? 14) * 1.5 * dt;
      const distance = this.goal - this.x;
      if (Math.abs(distance) <= stride) { this.x = this.goal; this.rest(); }
      else { this.face = Math.sign(distance); this.x += this.face * stride; }
      this.draw();
    } else if (now > this.until && this.mood !== 'busy') this.next();
  };

  get pet() { return this.sprite.pet; }

  /** Se muda otra. Llega saltando: ver scenes/pets.ts. */
  wear(pet: PetId) {
    this.sprite.wear(pet);
    this.box.style.setProperty('view-transition-name', `pet-${pet}`);
    this.rest();
    this.react();
  }

  /** Vuelve a su sitio junto al notch, para salir volando desde ahí. */
  settle() { this.x = this.goal = 0; this.face = 1; this.draw(); this.rest(); }

  /** Hay algo en marcha en el notch: en cuanto puede, se duerme. */
  quiet(isQuiet: boolean) {
    this.isQuiet = isQuiet;
    if (isQuiet && this.mood === 'idle') this.until = this.now + 0.6;
    if (!isQuiet && this.mood === 'sleep') this.until = this.now + 1;
  }

  react() { this.noticed = this.now; this.play('react', 1); }
  /** Una vuelta de juego. En su dibujo lleva la pelota. */
  toy() { this.play('play', 1); }
  celebrate() { this.noticed = this.now; this.play('play', 3); }
  dance() { if (!this.isQuiet) { this.noticed = this.now; this.play('dance', 4); } }

  private play(clip: string, loops: number) {
    this.mood = 'busy';
    this.sprite.play(clip, { loops, then: () => this.rest() });
  }

  private rest() {
    this.mood = 'idle';
    this.until = this.now + (this.isQuiet ? 0.6 : between(3, 8));
    this.sprite.play('idle');
  }

  private next() {
    if (this.mood === 'sleep') { this.noticed = this.now; return this.rest(); }
    if (this.isQuiet || this.now - this.noticed > 45) {
      this.mood = 'sleep';
      this.until = this.isQuiet ? Infinity : this.now + between(20, 40);
      return this.sprite.play('sleep');
    }
    if (Math.random() < 0.6) {
      const range = parseFloat(getComputedStyle(this.box).getPropertyValue('--range')) || 0;
      if (!range) return this.rest();
      this.mood = 'walk';
      this.goal = between(0, range);
      this.sprite.play('walk');
    } else this.play('play', 2);
  }

  private draw() {
    this.box.style.setProperty('--x', `${Math.round(this.x * 2) / 2}px`);
    this.sprite.element.style.scale = this.face < 0 ? '-1 1' : '';
  }
}
