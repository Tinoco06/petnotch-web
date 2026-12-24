import pets from '../data/pets.json';

export type PetId = keyof typeof pets;
interface Clip { file: string; frames: number; fps: number; loop: boolean; sequence?: number[]; speed?: number; mirrors?: boolean }

export const petIds = Object.keys(pets) as PetId[];
const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export const canvasOf = (pet: PetId) => pets[pet].canvas as [number, number];
export const clipsOf = (pet: PetId) => pets[pet].clips as unknown as Record<string, Clip>;
const imageOf = (pet: PetId, clip: Clip) => `${base}/pets/${pet}/${clip.file}`;

/** Los dibujos pesan poco: se piden todos juntos y así ningún cambio de gesto parpadea. */
export function preload() {
  for (const pet of petIds) for (const clip of Object.values(clipsOf(pet))) new Image().src = imageOf(pet, clip);
}

/** Pasa los fotogramas de una mascota, al ritmo que dice su manifiesto. */
export class Sprite {
  readonly element: HTMLElement;
  clip = '';
  private frames = [0];
  private fps = 1;
  private loops = Infinity;
  private began = 0;
  private shown = -1;
  private then?: () => void;

  constructor(public pet: PetId, element?: HTMLElement) {
    this.element = element ?? document.createElement('span');
    this.element.classList.add('sprite');
    this.element.setAttribute('aria-hidden', 'true');
    this.wear(pet);
  }

  /** Cambia de mascota sin cambiar de sitio. */
  wear(pet: PetId) {
    this.pet = pet;
    this.clip = '';
    const [width, height] = canvasOf(pet);
    this.element.style.setProperty('--w', String(width));
    this.element.style.setProperty('--h', String(height));
    this.play('idle');
  }

  has(clip: string) { return clip in clipsOf(this.pet); }

  /** @param loops cuántas vueltas. Después llama a `then`. */
  play(name: string, { loops = Infinity, speed = 1, then }: { loops?: number; speed?: number; then?: () => void } = {}) {
    if (name === this.clip && loops === Infinity && !then) return;
    const clip = clipsOf(this.pet)[name];
    this.clip = name;
    this.frames = clip.sequence ?? Array.from({ length: clip.frames }, (_, i) => i);
    this.fps = clip.fps * speed;
    this.loops = clip.loop ? loops : 1;
    this.then = then;
    this.began = 0;
    this.shown = -1;
    this.element.style.setProperty('--n', String(clip.frames));
    this.element.style.backgroundImage = `url(${imageOf(this.pet, clip)})`;
    this.show(this.frames[0]);
  }

  /** Se queda en un fotograma. */
  hold(name: string, frame: number) {
    if (this.clip === `${name} quieto`) return;
    this.play(name);
    this.clip = `${name} quieto`;
    this.frames = [frame];
    this.show(frame);
  }

  /** Por qué fotograma va, contando desde el principio del clip. */
  get step() { return this.count; }
  private count = 0;

  tick(now: number) {
    this.began ||= now;
    const count = Math.floor((now - this.began) * this.fps);
    if (count >= this.frames.length * this.loops) {
      const then = this.then;
      this.then = undefined;
      this.loops = Infinity;
      if (then) return then();
      return;
    }
    this.count = count;
    // El último se queda puesto si no se repite.
    this.show(this.frames[count % this.frames.length]);
  }

  private show(frame: number) {
    if (frame === this.shown) return;
    this.shown = frame;
    this.element.style.setProperty('--f', String(frame));
  }
}
