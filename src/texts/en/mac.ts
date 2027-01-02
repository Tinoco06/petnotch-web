import { links, pages } from '../links.ts';

/** La página de Mac. */
export const mac = {
  title: 'PetNotch: a free notch app for your MacBook, with a pet',
  description: 'Battery, timers, reminders, music and Claude Code alerts beside your MacBook’s camera, with a pixel art pet that lives next door. Free and open source.',
  /** Al pegar el enlace en un chat o en una red. */
  share: { title: 'PetNotch: your notch has a pet now', alt: 'PetNotch, a pet for your MacBook’s notch. Two eyes look out from a black notch, and below it are Nori, Coco, Milo, Pipo and Tango.' },
  hero: {
    title: 'Your notch has a pet now',
    text: ['Battery, timers, reminders and music beside your MacBook’s camera.', 'And someone who lives next door.'],
    install: 'Install PetNotch',
    more: 'Try it here',
    needs: 'Free and open source. For Macs with Apple silicon and macOS 26.',
    scene: 'Nori, Coco, Pipo and Tango playing with a ball. Milo watches from beside the notch.',
  },
  try: {
    title: 'This one works',
    text: 'It’s the same notch you’d get. Click around in it, or make something happen.',
    tap: 'It’s the same notch you’d get. Tap it, or make something happen.',
    actions: [
      { id: 'charge', icon: 'bolt', text: 'Plug in the charger' }, { id: 'timer', icon: 'timer', text: 'Start 10 seconds' },
      { id: 'remind', icon: 'bell', text: 'Write a reminder' }, { id: 'song', icon: 'note', text: 'Play a song' },
      { id: 'task', icon: 'check', text: 'Finish a task' }, { id: 'record', icon: 'record', text: 'Record the screen', stop: 'Stop recording' },
    ],
    note: 'It’s a demo: nothing here is recorded or sent.',
    device: 'A MacBook running PetNotch',
  },
  charge: {
    title: 'Plug it in and watch the edge',
    text: 'A green light runs up the side of the screen and into the notch. Point at the notch any time to see how long you have left. It only speaks up at 20% and at 10%.',
  },
  focus: {
    title: 'It naps while you work',
    text: 'Start a timer and it stays in the notch, out of the way. There’s a stopwatch and a pomodoro, too. Turn on the moon and only what matters gets through: a low battery, a timer that ends, a task that needs you.',
    reminders: 'Write reminders as you’d say them: “call Ana tomorrow at 9”.',
    scene: 'Milo, asleep.',
  },
  tasks: {
    title: 'Know when it’s done',
    /** Lo que lleva `kind` se puede tocar: enseña ese aviso. */
    text: [
      { text: 'Claude Code, a build, any long command. The notch tells you when it ' }, { text: 'ends', kind: 'done', after: ',' },
      { text: ' when it ' }, { text: 'fails', kind: 'failed', after: '' }, { text: ' and when it ' }, { text: 'needs you', kind: 'waiting', after: '.' },
      { text: ' One click takes you back to it.' },
    ],
    /** Lo que sale en la terminal: la orden, lo que hace y cómo acaba. */
    runs: {
      done: ['npm run build', 'Building my-app…', 'Ready in 42 s'],
      failed: ['npm test', 'Testing my-app…', '2 of 148 tests failed'],
      waiting: ['npm run deploy', 'Uploading my-app…', 'Go live now? (y/n)'],
    },
    link: 'How to connect it',
    scene: 'Pipo, celebrating with his wings up.',
  },
  more: {
    title: 'And for the rest of the day',
    point: 'Point at one, and look up.', tap: 'Keep scrolling, and look up.',
    items: [
      { id: 'song', name: 'Music', text: 'What’s playing in Music or Spotify, with its buttons. Your pet dances when a song starts.' },
      { id: 'calendar', name: 'Calendar', text: 'The month at a glance, and the time in up to three other cities.' },
      { id: 'record', name: 'Screen recording', text: 'The whole screen or a single window, with sound, your voice, both or neither.' },
      { id: 'remind', name: 'Shortcuts', text: 'Open the panel, write a reminder or start recording from any app. You choose the keys.' },
    ],
  },
  pets: {
    title: 'Choose who moves in',
    text: 'Click one and it goes up to live by the notch. Up there, click it and it jumps. Double-click and it plays.',
    tap: 'Tap one and it goes up to live by the notch. Up there, tap it and it jumps. Tap it twice and it plays.',
    here: 'Lives by the notch',
    moved: 'now lives by your notch',
    draw: 'Or draw your own. It takes no code.',
    guide: links.pets,
  },
  private: {
    title: 'It keeps to itself',
    items: [
      ['No internet, no account, no telemetry.', ''],
      ['It never watches your screen.', 'To record, you pick what, in macOS’s own window.'],
      ['It asks for two permissions, and only if you use them:', 'your music buttons, and your voice in a recording.'],
      ['At rest it takes under 0.1% of the processor.', 'Memory, about 15 MB, or 45 once you have opened Settings.'],
      ['Every line is public.', 'Read it before you install it.'],
    ],
  },
  install: {
    title: 'Install it in about a minute',
    text: 'PetNotch is built on your own Mac, so there’s no download to trust blindly.',
    steps: [
      { text: 'Open Terminal. If you don’t have Apple’s free command line tools, get them and wait until they’re installed.', code: 'xcode-select --install' },
      { text: 'Paste this.', code: `git clone ${links.repo}.git; cd PetNotch && git pull && ./scripts/install.sh` },
      { text: 'Look up. It’s already there.' },
    ],
    copy: 'Copy', copied: 'Copied',
    needs: 'You need an Apple silicon Mac with macOS 26 or later. If it has no notch, PetNotch draws one.',
    notes: [{ text: 'On Windows? Meet the island.', to: pages.en.windows }],
  },
  questions: {
    title: 'Questions',
    items: [
      { q: 'What is PetNotch?', a: 'A free, open source notch app for Mac. It shows the battery, timers, reminders, music and task alerts beside the camera, and a pixel art pet lives next to them. There are five to choose from: Milo, Coco, Nori, Pipo and Tango.' },
      { q: 'Will it work on my Mac?', a: 'On any Apple silicon Mac with macOS 26 or later. If yours has no notch, like a MacBook Neo or an iMac, PetNotch draws one at the top of the screen. It’s in daily use on a 15-inch MacBook Air and less tested on the rest, so if something looks off on yours,', link: { text: 'tell us', to: links.issues } },
      { q: 'Is it free?', a: 'Yes. It’s open source under the MIT license, pets included.' },
      { q: 'Why do I need Terminal?', a: 'macOS blocks downloaded apps unless their author pays Apple for a developer account. An app built on your own Mac opens normally, and you can read every line of it first.' },
      { q: 'Does it drain the battery?', a: 'At rest it takes under 0.1% of the processor. Nothing is drawn while the pet is behind the notch, and a sleeping pet stops moving after about 24 seconds.' },
      { q: 'What can it see?', a: 'What you type in it, and what your Mac tells every app: the battery, the time, the song that’s playing. It has no access to your files, your calendar or your screen, and it never connects to the internet.' },
      { q: 'Does it work in full screen?', a: 'It hides there and comes back on its own. If you’d rather keep it, there’s a switch in Settings.' },
      { q: 'Can I have the notch without the pet, or the pet without the notch?', a: 'Both. Each one has its own switch.' },
      { q: 'Can I draw my own pet?', a: 'Yes, and it takes no code: a folder with its pictures and a small file that describes them.', link: { text: 'Here’s how', to: links.pets } },
      { q: 'Is there a version for Windows?', a: 'Yes, made by Angelfmoncada, and you can download it now. There’s no notch there, so it’s a small island that floats at the top of the screen, with the same five pets.', link: { text: 'Have a look', to: pages.en.windows } },
      { q: 'How do I remove it?', a: 'Quit it from its icon in the menu bar and move it from Applications to the Trash. If you connected task alerts, remove their hooks too.' },
    ],
  },
  footer: { scene: 'The pets that aren’t by the notch, asleep on the floor.' },
} as const;
