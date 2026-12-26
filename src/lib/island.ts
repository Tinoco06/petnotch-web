import type { Companion } from './companion';
import { precise, untilNextSecond, valueOf, type Count } from './counts';
import type { Front } from './front';
import { current, live, post, Priority, type Notice } from './notices';
import { cover, songs, timeText } from './samples';
import { say } from './say';
import { canvasOf } from './sprite';

interface Shown extends Notice {
  icon: string;
  title: string | (() => string);
  detail?: string;
  /** Lo llena que está la línea, de 0 a 1. */
  level?: number | (() => number);
  tone?: string;
}

/** Alto de cada página del panel, en puntos. De ancho, todas 455. Lo mismo que miden las imágenes de `public/windows`. */
const pages = { now: 316, focus: 392, calendar: 306, computer: 404 };
type Page = keyof typeof pages;
/** Las capturas de ahora llevan a Nori pintada. Con `false`, la mascota viva anda sobre la línea de la imagen: docs/WINDOWS.md. */
const picturesHavePet = true;

// `Palette.cs`, tema oscuro.
const accent = '#f4b04f', positive = '#7bd3a4', neutral = '#f1f4f7';
const songLength = 214;
const words = say.windows;

/** La isla de Windows. Medidas de `IslandLayout.cs`; tiempos de `IslandStateMachine.cs` y de cada módulo. */
export class Island implements Front {
  private notices: Shown[] = [];
  private page: Page = 'now';
  private isOpen = false;
  private isHeld = false;
  private isPointed = false;
  private hover = 0;
  private wake = 0;
  private wasAtRest = true;

  private volume = 0.4;
  private isPlugged = false;
  private hasHeadphones = false;
  private song?: { index: number; from: number };
  private timer?: Count;

  constructor(private root: HTMLElement, private pet: Companion) {
    root.classList.toggle('alive', !picturesHavePet);
    this.listen();
    this.render();
    // Los nombres de las letras cambian de ancho cuando llega la fuente del sistema.
    void document.fonts.ready.then(() => this.render());
  }

  // MARK: Lo que se le puede pedir desde la página

  show(id: string) {
    this.hush();
    switch (id) {
      case 'volume': this.turnUp(); break;
      case 'headphones':
        this.hasHeadphones = !this.hasHeadphones;
        this.post({ id, ends: 3000, icon: 'bluetooth', title: words.headphones, detail: this.hasHeadphones ? words.battery(say.percent(80)) : words.disconnected, tone: this.hasHeadphones ? positive : neutral });
        break;
      case 'charge':
        this.isPlugged = !this.isPlugged;
        this.post({ id, ends: 3000, icon: this.isPlugged ? 'bolt' : 'battery', title: this.isPlugged ? words.pluggedIn : words.onBattery, detail: say.percent(64), level: 0.64, tone: this.isPlugged ? positive : neutral });
        break;
      case 'song': this.play(); break;
      case 'timer':
        this.timer = { end: Date.now() + 10_000 };
        this.post({ id, priority: Priority.ongoing, icon: 'clock', title: () => precise(this.timer!), detail: words.countdown, level: () => 1 - valueOf(this.timer!) / 10_000, tone: accent });
        this.pet.quiet(true);
        break;
      case 'remind': this.post({ id, priority: Priority.critical, ends: 8000, icon: 'bell', title: words.reminder, detail: timeText(), tone: accent }); break;
      case 'network': this.post({ id, ends: 60_000, icon: 'offline', title: words.offline, detail: words.disconnected, tone: accent }); break;
      case 'calendar': this.open('calendar', true); break;
    }
  }

  end(id: string) {
    if (id === 'network') this.post({ id, ends: 3000, icon: 'wifi', title: words.home, detail: words.connected, tone: neutral });
    if (id === 'calendar') this.close();
  }

  /** Se ha mudado otra mascota, con otro tamaño. */
  refit() { this.render(); }

  /** El volumen que marca el scroll en la sección de la línea. */
  setVolume(level: number) {
    this.volume = level;
    this.postVolume();
  }

  open(page?: string, isHeld = false) {
    if (page) this.page = page as Page;
    this.isOpen = true;
    this.isHeld = isHeld;
    this.render();
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = this.isHeld = this.isPointed = false;
    this.render();
  }

  hush() {
    this.notices = this.notices.filter((notice) => notice.priority === Priority.ongoing);
    this.close();
  }

  showFocus(isHere: boolean) {
    if (isHere) {
      this.post({ id: 'pomodoro', priority: Priority.ongoing, icon: 'clock', title: '18:17', detail: words.focusing, level: 0.27, tone: accent });
      this.open('focus', true);
    } else {
      this.notices = this.notices.filter((notice) => notice.id !== 'pomodoro');
      this.page = 'now';
      this.close();
      this.render();
    }
    this.pet.quiet(isHere);
  }

  private play() {
    this.song = { index: this.song ? (this.song.index + 1) % songs.length : 0, from: Date.now() - 82_000 };
    const { title, artist } = songs[this.song.index];
    this.root.querySelector('.art')!.innerHTML = cover(songs[this.song.index]);
    this.set('song', title);
    this.set('artist', artist);
    const level = () => ((Date.now() - this.song!.from) / 1000 / songLength) % 1;
    this.post({ id: 'song', priority: Priority.ongoing, icon: 'note', title, detail: artist, level, tone: accent });
    this.pet.celebrate();
  }

  /** Como pulsar la tecla unas cuantas veces. */
  private turnUp() {
    const steps = this.volume > 0.9 ? [0.1, 0.16, 0.22] : [0.06, 0.12, 0.22];
    const from = this.volume > 0.9 ? 0 : this.volume;
    steps.forEach((step, i) => setTimeout(() => { this.volume = Math.min(1, from + step); this.postVolume(); }, i * 110));
  }

  private postVolume() {
    const percent = say.percent(Math.round(this.volume * 100));
    this.set('volume', percent);
    this.post({ id: 'volume', ends: 1800, icon: 'speaker', title: words.volume, detail: percent, level: this.volume, tone: accent }, false);
  }

  // MARK: Avisos

  private post(notice: Omit<Shown, 'ends' | 'priority'> & { ends?: number; priority?: Notice['priority'] }, isSpoken = true) {
    this.notices = post(this.notices, { priority: Priority.transient, ...notice, ends: notice.ends && Date.now() + notice.ends });
    if (isSpoken) this.set('spoken', `${typeof notice.title === 'string' ? notice.title : notice.title()} ${notice.detail ?? ''}`);
    this.render();
  }

  private settle(now: number) {
    if (this.timer && this.timer.end! <= now) {
      this.timer = undefined;
      this.notices = post(this.notices.filter((notice) => notice.id !== 'timer'), { id: 'done', priority: Priority.critical, ends: now + 6000, icon: 'clock', title: words.timeIsUp, detail: words.countdown, tone: accent });
      this.set('spoken', words.timeIsUp);
      this.pet.quiet(false);
      this.pet.celebrate();
    }
    this.notices = live(this.notices, now);
  }

  // MARK: Dibujo

  private render() {
    clearTimeout(this.wake);
    const now = Date.now(), { root } = this;
    this.settle(now);
    const notice = current(this.notices);
    const phase = this.isOpen ? 'panel' : this.isPointed ? 'preview' : notice ? 'notice' : 'rest';

    for (const name of ['clock', 'time', 'tray-time']) this.set(name, timeText());
    this.set('tray-date', new Date().toLocaleDateString(say.locale));
    this.set('date', new Date().toLocaleDateString(say.locale, { weekday: 'short', month: 'short', day: 'numeric' }));
    root.classList.toggle('sings', Boolean(this.song));
    if (notice) {
      root.dataset.icon = notice.icon;
      this.set('title', typeof notice.title === 'string' ? notice.title : notice.title());
      this.set('detail', notice.detail ?? '');
    }
    // Al señalar, la línea es la de lo que suena.
    const source = phase === 'preview' ? this.notices.find(({ id }) => id === 'song') : notice;
    const level = source?.level === undefined ? 0 : typeof source.level === 'number' ? source.level : source.level();
    root.style.setProperty('--level', String(Math.max(0, Math.min(1, level))));
    root.style.setProperty('--tone', source?.tone ?? accent);
    for (const image of root.querySelectorAll<HTMLElement>('[data-of]')) image.classList.toggle('on', image.dataset.of === this.page);
    for (const tab of root.querySelectorAll<HTMLElement>('[data-page]')) tab.toggleAttribute('aria-current', tab.dataset.page === this.page);
    root.querySelector<HTMLElement>('.panel')!.inert = !this.isOpen;
    root.querySelector('.open')!.setAttribute('aria-expanded', String(this.isOpen));

    // Al dejar el reposo, la mascota vuelve a su esquina: ya no hay sitio para pasear.
    if (this.wasAtRest && phase !== 'rest') this.pet.settle();
    this.wasAtRest = phase === 'rest';
    root.dataset.phase = phase;
    this.shape(phase);

    const counts = this.timer ? [untilNextSecond(this.timer, now)] : [];
    const minutes = 60_000 - (now % 60_000), song = this.song ? [5000] : [];
    const wait = Math.min(minutes, ...counts, ...song, ...this.notices.flatMap(({ ends }) => (ends ? [ends - now] : [])));
    this.wake = window.setTimeout(() => this.render(), Math.max(wait, 30) + 8);
  }

  /** Cuánto mide, según lo que enseña y la mascota que vive en ella. */
  private shape(phase: string) {
    const { root } = this, [wide, tall] = canvasOf(this.pet.pet).map((size) => size * 2);
    const edge = 14, gap = 8, ground = tall + 4, inset = (height: number) => (height > 47 ? 9 : 6);
    const rest = Math.max(40, ground + 6), height = Math.max(rest, ground + inset(rest));
    const set = (name: string, value: number) => root.style.setProperty(name, `${value}px`);
    if (phase === 'panel') {
      root.style.setProperty('--page', String(pages[this.page]));
      const scale = root.querySelector<HTMLElement>('.panel')!.offsetWidth / 455;
      set('--range', picturesHavePet ? 0 : Math.max(0, 132 * scale - wide));
      return;
    }
    const face = root.querySelector<HTMLElement>(`[data-face='${phase}']`)!;
    const content = face.offsetWidth, needed = edge + wide + gap + content + edge;
    const total = Math.min(phase === 'rest' ? Math.max(168, needed) : needed, 400, innerWidth - 24);
    const tallest = Math.max(height, phase === 'preview' ? face.offsetHeight : 0);
    set('--wide', total);
    set('--tall', tallest);
    set('--ground', tallest - inset(tallest));
    set('--range', phase === 'rest' ? Math.max(0, total - content - edge * 2 - gap - wide) : 0);
  }

  private set(name: string, value: string) {
    const element = document.querySelector<HTMLElement>(`[data-t="${name}"]`);
    if (element && element.textContent !== value) element.textContent = value;
  }

  // MARK: Lo que hace quien visita

  private listen() {
    const { root } = this;
    const button = root.querySelector<HTMLElement>('.open')!;
    button.addEventListener('click', (event) => {
      this.open();
      if (event.detail === 0) root.querySelector<HTMLElement>('[data-page][aria-current]')?.focus();
    });
    root.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') this.pointer(true); });
    root.addEventListener('pointerleave', (event) => { if (event.pointerType === 'mouse') this.pointer(false); });
    document.addEventListener('pointerdown', (event) => {
      const isOutside = !root.contains(event.target as Node) && !(event.target as Element).closest('[data-do], [data-show]');
      if (this.isOpen && !this.isHeld && isOutside) this.close();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !this.isOpen) return;
      const hadFocus = root.contains(document.activeElement);
      this.close();
      if (hadFocus) button.focus();
    });
    for (const tab of root.querySelectorAll<HTMLElement>('[data-page]')) tab.addEventListener('click', () => { this.page = tab.dataset.page as Page; this.render(); });
    root.querySelector('[data-act="settings"]')!.addEventListener('click', () => { this.close(); root.dispatchEvent(new CustomEvent('go', { detail: '#pets', bubbles: true })); });
    root.querySelector('[data-act="minimize"]')!.addEventListener('click', () => this.close());
  }

  private pointer(isInside: boolean) {
    clearTimeout(this.hover);
    this.hover = window.setTimeout(() => {
      this.isPointed = isInside && !this.isOpen;
      if (isInside && !this.isOpen) this.pet.react();
      if (!isInside && this.isOpen && !this.isHeld) return this.close();
      this.render();
    }, isInside ? 220 : 450);
  }
}
