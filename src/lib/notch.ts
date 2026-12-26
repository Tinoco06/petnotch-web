import type { Companion } from './companion';
import { isPaused, minute, precise, second, short, toggle, untilNextSecond, valueOf, type Count } from './counts';
import type { Front } from './front';
import type { EdgeLight } from './light';
import { current, live, post, Priority, type Notice } from './notices';
import { describe, understand, type Phrase } from './phrase';
import { cover, songs, timeText } from './samples';
import { lang, say } from './say';

interface Shown extends Notice {
  shape: 'wings' | 'line';
  icon: string;
  /** En las alas, el dato; en la línea, lo que destaca. */
  text: string | (() => string);
  detail?: string;
  tint?: string;
  /** Color del icono, y el de `detail`, si no es gris. */
  tone?: string;
  color?: string;
}

export type Page = 'now' | 'focus' | 'calendar';
export type TaskKind = 'done' | 'failed' | 'waiting';

const green = '#30d158', red = '#ff453a', orange = '#ff9f0a', yellow = '#ffd60a';
const words = say.mac;
const tasks: Record<TaskKind, { icon: string; color: string }> = { done: { icon: 'check', color: green }, failed: { icon: 'failed', color: red }, waiting: { icon: 'hand', color: orange } };
/** El notch de la app de Mac. Medidas y tiempos, los suyos. */
export class Notch implements Front {
  private notices: Shown[] = [];
  private page: Page = 'now';
  private isOpen = false;
  /** Lo ha abierto el scroll y no el usuario: salir con el cursor no lo cierra. */
  private isHeld = false;
  private isPeeking = false;
  private isQuiet = false;
  private hover = 0;
  private wake = 0;

  private timer?: Count;
  private pomodoro?: Count & { round: number; isRest: boolean };
  private isBorrowed = false;
  private recording?: Count;
  /** Ya sonaba al llegar: así el panel se ve como en un día normal. */
  private song = { index: 0, isPlaying: true };
  private inbox?: { name: string; kind: TaskKind };
  /** El primero es de ejemplo: se va en cuanto alguien escribe el suyo. */
  private reminders: { text: string; date: Date; repeat: Phrase['repeat']; isSample?: boolean }[] = [{ text: words.plants, date: understand(words.plantsAt, lang).date!, repeat: 'weekly', isSample: true }];
  private month = 0;
  /** De qué canción es la carátula puesta. */
  private covered = '';

  constructor(private root: HTMLElement, private pet: Companion, private light: EdgeLight) {
    this.listen();
    this.drawCalendar();
    this.render();
  }

  // MARK: Lo que se le puede pedir desde la página

  async charge() {
    await this.light.start();
    this.plugged();
  }

  plugged(announces = true) {
    this.set('power', words.charging);
    this.set('peek', words.chargingShort);
    if (announces) this.post({ id: 'power', priority: Priority.transient, ends: 3200, shape: 'wings', icon: 'bolt', text: say.percent(78), tone: green, tint: green }, words.plugged);
  }

  unplugged() {
    this.set('power', words.battery);
    this.set('peek', words.batteryShort);
    this.retire('power');
  }

  show(id: string, isAsked = false) {
    this.hush();
    switch (id) {
      case 'charge': void this.charge(); break;
      case 'timer': this.startTimer(10_000); break;
      case 'remind': this.remind(isAsked); break;
      case 'song': this.play(); break;
      case 'task': this.task(); break;
      case 'record': this.toggleRecording(); break;
      case 'calendar': this.open('calendar', true); break;
    }
  }

  end(id: string) {
    if (id === 'record' && this.isRecording) this.toggleRecording();
    if (id === 'calendar' || id === 'remind') this.close();
  }

  hush() {
    this.notices = this.notices.filter((notice) => notice.priority === Priority.ongoing);
    this.close();
  }

  startTimer(time: number) {
    this.timer = { end: Date.now() + time };
    this.retire('timer.done');
    this.sync();
  }

  play(index = this.song.index + 1) {
    this.song = { index: (index + songs.length) % songs.length, isPlaying: true };
    const { title, artist } = songs[this.song.index];
    this.post({ id: 'song', priority: Priority.transient, ends: 5000, shape: 'line', icon: 'art', text: title, detail: artist }, words.playing(title, artist));
    this.pet.dance();
  }

  task(kind: TaskKind = 'done', name = words.task) {
    const { icon, color } = tasks[kind], text = words[kind];
    this.inbox = { name, kind };
    // Solo que te necesiten atraviesa el modo concentración.
    const [priority, ends] = kind === 'waiting' ? [Priority.critical, 10_000] : [Priority.transient, 6000];
    this.post({ id: 'task', priority, ends, shape: 'line', icon, text: name, detail: text, tone: color, color, tint: color }, `${name} ${text}`);
    if (kind === 'done') this.pet.celebrate(); else this.pet.react();
  }

  toggleRecording() {
    if (this.recording) {
      const length = precise(this.recording);
      this.recording = undefined;
      this.post({ id: 'recorded', priority: Priority.transient, ends: 5000, shape: 'line', icon: 'check', text: words.saved, detail: length, tone: green }, words.saved);
    } else this.recording = { from: Date.now() };
    this.sync();
    this.root.dispatchEvent(new CustomEvent('recording', { detail: this.isRecording, bubbles: true }));
  }

  /** Abre el panel listo para escribir. Con un clic toma el teclado; al señalar, solo se enseña. */
  remind(takesKeyboard = true) { this.open('focus', !takesKeyboard); this.edit(true, takesKeyboard); }

  get isRecording() { return Boolean(this.recording); }

  open(page?: string, isHeld = false) {
    if (page) this.page = page as Page;
    this.isOpen = true;
    this.isHeld = isHeld;
    this.render();
  }

  close() {
    if (!this.isOpen) return;
    this.edit(false);
    this.isOpen = this.isHeld = this.isPeeking = false;
    this.render();
  }

  /** Abierto, con un pomodoro a medias. */
  showFocus(isHere: boolean) {
    if (isHere) {
      if (!this.pomodoro) {
        this.isBorrowed = true;
        this.pomodoro = { end: Date.now() + 18 * minute + 17 * second, round: 1, isRest: false };
        this.isQuiet = true;
      }
      this.open('focus', true);
    } else {
      if (this.isBorrowed) [this.pomodoro, this.isQuiet, this.isBorrowed] = [undefined, false, false];
    }
    // Primero se retira su aviso; si no, al cerrar se pintaría un pomodoro que ya no está.
    this.sync();
    if (!isHere) this.close();
  }

  // MARK: Avisos

  private post(notice: Omit<Shown, 'ends'> & { ends?: number }, spoken?: string) {
    this.notices = post(this.notices, { ...notice, ends: notice.ends && Date.now() + notice.ends });
    if (spoken) this.set('spoken', spoken);
    this.render();
  }

  private retire(id: string) {
    this.notices = this.notices.filter((notice) => notice.id !== id);
    this.render();
  }

  /** Lo que está en marcha, siempre a la vista en las alas. */
  private sync() {
    const running: [string, Count | undefined, string, string][] = [
      ['timer', this.timer, this.timer?.from !== undefined ? 'stopwatch' : 'timer', orange], ['pomodoro', this.pomodoro, 'target', orange], ['recording', this.recording, 'record', red],
    ];
    for (const [id, count, icon, tone] of running) {
      const isShown = this.notices.some((notice) => notice.id === id);
      if (count && !isShown) this.notices = post(this.notices, { id, priority: Priority.ongoing, shape: 'wings', icon, tone, text: () => { const running = this.countOf(id); return running ? short(running) : ''; } });
      if (!count && isShown) this.notices = this.notices.filter((notice) => notice.id !== id);
    }
    this.pet.quiet(Boolean(this.timer || this.pomodoro || this.recording));
    this.render();
  }

  private countOf = (id: string) => (id === 'timer' ? this.timer : id === 'pomodoro' ? this.pomodoro : this.recording);

  /** Lo que ha llegado a su hora. */
  private settle(now: number) {
    if (this.timer?.end !== undefined && !isPaused(this.timer) && this.timer.end <= now) {
      this.timer = undefined;
      this.post({ id: 'timer.done', priority: Priority.critical, ends: 6000, shape: 'wings', icon: 'bell', text: words.ready, tone: yellow, tint: yellow }, words.timerDone);
      this.sync();
      this.pet.celebrate();
    }
    if (this.pomodoro?.end !== undefined && !isPaused(this.pomodoro) && this.pomodoro.end <= now) this.skip();
    const due = this.reminders.find((reminder) => reminder.date.getTime() <= now);
    if (due) {
      this.reminders = this.reminders.filter((reminder) => reminder !== due);
      this.post({ id: 'reminder', priority: Priority.critical, ends: 12000, shape: 'line', icon: 'bell', text: due.text, tone: yellow, tint: yellow }, due.text);
    }
    this.notices = live(this.notices, now);
  }

  // MARK: Dibujo

  private render() {
    clearTimeout(this.wake);
    const now = Date.now();
    this.settle(now);
    const { root } = this;
    const notice = current(this.notices, this.isQuiet);
    const phase = this.isOpen ? 'open' : this.isPeeking ? 'peek' : notice ? notice.shape : 'rest';
    const shown: Partial<Shown> & Pick<Shown, 'icon' | 'text' | 'shape'> = notice ?? { icon: 'battery', text: say.percent(78), shape: 'wings' };
    const text = typeof shown.text === 'string' ? shown.text : shown.text();

    root.dataset.icon = shown.icon;
    this.set(shown.shape === 'line' ? 'line' : 'wing', text);
    if (shown.shape === 'line') this.set('detail', shown.detail ?? '');
    root.style.setProperty('--detail', shown.color ?? '#999');
    root.style.setProperty('--tone', shown.tone ?? '#fff');
    if (shown.tint) { root.dataset.tint = ''; root.style.setProperty('--tint', shown.tint); } else delete root.dataset.tint;

    const rows = this.page === 'now' && this.inbox ? 4 : 3;
    root.style.setProperty('--rows', String(rows));
    root.dataset.phase = phase;
    document.documentElement.classList.toggle('opened', this.isOpen);
    root.querySelector<HTMLElement>('.panel')!.inert = !this.isOpen;
    root.querySelector('.open')!.setAttribute('aria-expanded', String(this.isOpen));
    for (const page of root.querySelectorAll<HTMLElement>('.page')) page.classList.toggle('on', page.dataset.of === this.page);
    for (const button of root.querySelectorAll<HTMLElement>('[data-page]')) button.toggleAttribute('aria-current', button.dataset.page === this.page);
    root.querySelector('[data-act="moon"]')!.setAttribute('aria-pressed', String(this.isQuiet));
    this.drawCards();

    // Nada se repite porque sí: se despierta cuando cambia algo que se ve.
    const counts = [this.timer, this.pomodoro, this.recording].filter((count) => count && !isPaused(count)) as Count[];
    const next = [...counts.map((count) => untilNextSecond(count, now)), ...this.notices.flatMap((n) => (n.ends ? [n.ends - now] : [])), ...this.reminders.map((r) => r.date.getTime() - now)];
    const wait = Math.min(...next);
    if (Number.isFinite(wait)) this.wake = window.setTimeout(() => this.render(), Math.min(Math.max(wait, 30) + 8, 2 ** 31 - 1));
  }

  private drawCards() {
    const { timer, pomodoro, recording, song, inbox } = this;
    this.when('timer-idle', !timer);
    this.when('timer-on', Boolean(timer));
    this.when('timer-down', Boolean(timer && timer.from === undefined));
    if (timer) {
      this.set('timer', precise(timer));
      const end = timeText(new Date(Date.now() + valueOf(timer)));
      this.set('timer-detail', isPaused(timer) ? words.paused : timer.from !== undefined ? words.stopwatch : words.endsAt(end));
      this.paused('pause-timer', isPaused(timer));
    }
    this.when('pomodoro-idle', !pomodoro);
    this.when('pomodoro-on', Boolean(pomodoro));
    this.set('pomodoro', pomodoro ? precise(pomodoro) : 'Pomodoro');
    this.set('round', !pomodoro ? words.rounds : isPaused(pomodoro) ? words.paused : pomodoro.isRest ? words.rest : words.round(pomodoro.round));
    this.paused('pause-pomodoro', isPaused(pomodoro));

    const [reminder] = [...this.reminders].sort((a, b) => a.date.getTime() - b.date.getTime()), others = this.reminders.length - 1;
    this.set('reminder', reminder?.text ?? words.remindMe);
    this.set('when', !reminder ? words.firstExample : describe(reminder.date, reminder.repeat, lang) + (others ? ` · ${words.more(others)}` : ''));
    this.root.querySelector<HTMLElement>('[data-act="forget"]')!.hidden = !reminder;

    this.when('record-idle', !recording);
    this.when('record-on', Boolean(recording));
    this.set('record', recording ? precise(recording) : words.recording);

    const task = this.root.querySelector<HTMLElement>('[data-card="task"]')!;
    task.hidden = !inbox;
    if (inbox) {
      task.dataset.kind = inbox.kind;
      this.set('task', `${inbox.name} ${words[inbox.kind]}`);
    }

    const { title, artist } = songs[song.index];
    this.set('song', title);
    this.set('artist', artist);
    this.paused('toggle', !song.isPlaying);
    if (this.covered !== title) for (const art of this.root.querySelectorAll('.art')) art.innerHTML = cover(songs[song.index]);
    this.covered = title;
  }

  private drawCalendar() {
    const today = new Date(), first = new Date(today.getFullYear(), today.getMonth() + this.month, 1);
    const month = first.toLocaleDateString(say.locale, { month: 'long', year: 'numeric' });
    this.set('month', month[0].toUpperCase() + month.slice(1));
    const start = new Date(first.getFullYear(), first.getMonth(), 1 - first.getDay());
    const names = words.weekdays.split(' ').map((name) => `<span class="name">${name}</span>`);
    const cells = Array.from({ length: 42 }, (_, i) => {
      const day = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const kind = day.toDateString() === today.toDateString() ? 'today' : day.getMonth() !== first.getMonth() ? 'other' : '';
      return `<span class="${kind}">${day.getDate()}</span>`;
    });
    this.root.querySelector('[data-t="days"]')!.innerHTML = [...names, ...cells].join('');

    const minutesOf = (zone?: string) => {
      const parts = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(today);
      const [day, hour, minutes] = ['day', 'hour', 'minute'].map((type) => Number(parts.find((part) => part.type === type)!.value));
      return { day, time: hour * 60 + minutes };
    };
    const here = minutesOf();
    this.root.querySelector('[data-t="clocks"]')!.innerHTML = [[words.cities.madrid, 'Europe/Madrid'], [words.cities.tokyo, 'Asia/Tokyo'], [words.cities.losAngeles, 'America/Los_Angeles']].map(([city, zone]) => {
      const there = minutesOf(zone), days = there.day === here.day ? 0 : there.day === here.day + 1 || there.day < here.day - 1 ? 1 : -1;
      const hours = (there.time - here.time + days * 1440) / 60;
      const difference = hours === 0 ? words.sameTime : `${hours > 0 ? '+' : '−'}${Math.abs(hours)} h${days ? (days > 0 ? words.tomorrow : words.yesterday) : ''}`;
      return `<p><span><b>${city}</b><small>${difference}</small></span><b>${today.toLocaleTimeString(say.locale, { timeZone: zone, hour: 'numeric', minute: '2-digit', hour12: true })}</b></p>`;
    }).join('');
  }

  private set(name: string, value: string) {
    const element = document.querySelector<HTMLElement>(`[data-t="${name}"]`);
    if (element && element.textContent !== value) element.textContent = value;
  }
  private when(name: string, isShown: boolean) { for (const element of this.root.querySelectorAll<HTMLElement>(`[data-when="${name}"]`)) element.hidden = !isShown; }
  private paused(act: string, is: boolean) { this.root.querySelector(`[data-act="${act}"]`)!.toggleAttribute('data-paused', is); }

  // MARK: Lo que hace quien visita

  private listen() {
    const { root } = this;
    const input = root.querySelector<HTMLInputElement>('input')!;
    root.querySelector('.open')!.addEventListener('click', (event) => {
      this.open();
      // Con el teclado, el foco pasa al panel.
      if ((event as PointerEvent).detail === 0) root.querySelector<HTMLElement>('.head [aria-current]')?.focus();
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
      if (hadFocus) root.querySelector<HTMLElement>('.open')!.focus();
    });
    root.addEventListener('click', (event) => {
      const button = (event.target as Element).closest<HTMLElement>('[data-act], [data-page]');
      if (!button) return;
      if (button.dataset.page) { this.edit(false); this.page = button.dataset.page as Page; return this.render(); }
      this.act(button.dataset.act!, button);
    });
    input.addEventListener('input', () => {
      const { date, repeat } = understand(input.value, lang);
      this.set('understood', date ? describe(date, repeat, lang) : input.value ? words.sayWhen : words.sayIt);
    });
    input.form!.addEventListener('submit', (event) => {
      event.preventDefault();
      const { text, date, repeat } = understand(input.value, lang);
      if (!date) return;
      this.reminders = [...this.reminders.filter((reminder) => !reminder.isSample), { text, date, repeat }];
      this.edit(false);
      this.render();
    });
  }

  private pointer(isInside: boolean) {
    clearTimeout(this.hover);
    // Los tiempos de la app: un cuarto de segundo para abrir y algo más para perdonar un roce.
    this.hover = window.setTimeout(() => {
      if (isInside) this.isPeeking = !this.isOpen;
      else {
        this.isPeeking = false;
        // Mientras se escribe, que el cursor se vaya no lo cierra.
        if (this.isOpen && !this.isHeld && !this.root.querySelector('input')!.matches(':focus')) return this.close();
      }
      this.render();
    }, isInside ? 250 : 300);
  }

  private act(act: string, button: HTMLElement) {
    const now = Date.now();
    // Lo ha tocado: ya es suyo, y al seguir bajando no se le quita.
    if (/pomodoro|skip|moon/.test(act)) this.isBorrowed = false;
    switch (act) {
      case 'timer': return this.startTimer(Number(button.dataset.minutes) * minute);
      case 'stopwatch': this.timer = { from: now }; break;
      case 'more': if (this.timer) this.timer = isPaused(this.timer) ? { left: this.timer.left! + 5 * minute } : { end: this.timer.end! + 5 * minute }; break;
      case 'pause-timer': this.timer = this.timer && toggle(this.timer); break;
      case 'cancel-timer': this.timer = undefined; break;
      case 'pomodoro': this.pomodoro = { end: now + 25 * minute, round: 1, isRest: false }; this.isQuiet = true; break;
      case 'pause-pomodoro': this.pomodoro = this.pomodoro && toggle(this.pomodoro); break;
      case 'skip': return this.skip();
      case 'cancel-pomodoro': this.pomodoro = undefined; this.isQuiet = false; break;
      case 'moon': this.isQuiet = !this.isQuiet; break;
      case 'settings': return this.go('#pets');
      case 'go': return this.go('#tasks');
      case 'clear': this.inbox = undefined; this.notices = this.notices.filter((notice) => notice.id !== 'task'); break;
      case 'remind': return this.edit(true);
      case 'forget-draft': return this.edit(false);
      case 'forget': this.reminders = this.reminders.sort((a, b) => a.date.getTime() - b.date.getTime()).slice(1); break;
      case 'record': this.toggleRecording(); return;
      case 'speaker': case 'mic': {
        button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
        const [mac, voice] = ['speaker', 'mic'].map((name) => this.root.querySelector(`[data-act="${name}"]`)!.getAttribute('aria-pressed') === 'true');
        return this.set('sound', mac && voice ? words.bothSounds : mac ? words.macSound : voice ? words.voice : words.noSound);
      }
      case 'back': return this.play(this.song.index - 1);
      case 'forward': return this.play();
      case 'toggle': this.song.isPlaying = !this.song.isPlaying; break;
      case 'month-back': this.month--; return this.drawCalendar();
      case 'month-next': this.month++; return this.drawCalendar();
    }
    this.sync();
  }

  /** A otra parte de la página: ver scenes/travel.ts. */
  private go(hash: string) {
    this.close();
    this.root.dispatchEvent(new CustomEvent('go', { detail: hash, bubbles: true }));
  }

  private skip() {
    const { round, isRest } = this.pomodoro!;
    const isOver = isRest && round === 4;
    this.pomodoro = isOver ? undefined : { end: Date.now() + (isRest ? 25 : 5) * minute, round: isRest ? round + 1 : round, isRest: !isRest };
    this.isQuiet = Boolean(this.pomodoro && !this.pomodoro.isRest);
    this.sync();
  }

  private edit(isOn: boolean, takesKeyboard = true) {
    const input = this.root.querySelector('input')!;
    this.when('remind-idle', !isOn);
    this.when('remind-on', isOn);
    if (!isOn) { input.value = ''; this.set('understood', words.sayIt); }
    if (isOn && takesKeyboard) input.focus({ preventScroll: true });
  }
}
