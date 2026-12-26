import { links, pages } from '../links.ts';

/** La página de Windows. Los datos salen de los documentos de `windows/`: si allí cambian, aquí también. */
export const windows = {
  title: 'PetNotch for Windows: a notch-style island with a pet in it',
  description: 'Music, volume, timers and reminders on a small island at the top of your Windows 11 screen, with a pixel art pet that lives in it. Free and open source.',
  /** Al pegar el enlace en un chat o en una red. */
  share: { title: 'PetNotch for Windows: your desktop has a pet now', alt: 'PetNotch for Windows, a small island with a pet in it. Nori stands on a dark island, and below it are Milo, Coco, Pipo and Tango.' },
  hero: {
    title: 'Your desktop has a pet now',
    text: ['Music, volume, timers and reminders on an island at the top of your screen.', 'And someone who lives in it.'],
    install: 'Get it early',
    more: 'Try it here',
    needs: 'Free and open source. For Windows 11, and still being tested.',
    scene: 'Milo, Coco, Pipo and Tango playing with a ball. Nori watches from the island.',
  },
  try: {
    title: 'This one works',
    text: 'It’s the same island you’d get. Click around in it, or make something happen.',
    tap: 'It’s the same island you’d get. Tap it, or make something happen.',
    actions: [
      { id: 'volume', icon: 'speaker', text: 'Turn up the volume' }, { id: 'headphones', icon: 'bluetooth', text: 'Connect headphones' },
      { id: 'song', icon: 'note', text: 'Play a song' }, { id: 'charge', icon: 'bolt', text: 'Plug in the charger' },
      { id: 'timer', icon: 'clock', text: 'Start 10 seconds' }, { id: 'remind', icon: 'bell', text: 'Get a reminder' },
    ],
    note: 'It’s a demo: nothing here touches your computer.',
    device: 'A Windows laptop running PetNotch',
  },
  line: {
    title: 'Its floor is your progress',
    text: 'How loud it is, how far into the song, how long is left: the line under your pet fills up with whatever is going on. It also speaks up when a device connects, the charger goes in or the internet drops. Then it goes back to rest.',
  },
  focus: {
    title: 'It naps while you work',
    text: 'Start a countdown and it stays on the island, out of the way. There’s a stopwatch and a pomodoro, too. In focus mode only what matters appears: a low battery, a timer that ends, a reminder.',
    reminders: 'Reminders show up at their time, and they can repeat.',
    scene: 'Milo, asleep.',
  },
  computer: {
    title: 'See how your computer is doing',
    text: 'Processor, memory, graphics, disk and network. It only measures while you look. Below them, the tools of Windows and your own programs, one click away.',
    scene: 'Pipo, standing on the bar of the memory.',
  },
  more: {
    title: 'And for the rest of the day',
    point: 'Point at one, and look up.', tap: 'Keep scrolling, and look up.',
    items: [
      { id: 'song', name: 'Music', text: 'What’s playing, with its cover and its buttons, in any player that shares it with Windows.' },
      { id: 'calendar', name: 'Calendar', text: 'The month at a glance, and the time in up to four other cities.' },
      { id: 'headphones', name: 'Bluetooth', text: 'Your headphones or your mouse when they connect, with their battery if they share it.' },
      { id: 'network', name: 'Network', text: 'It tells you when the connection drops, and when it’s back.' },
    ],
  },
  pets: {
    title: 'Choose who moves in',
    text: 'Click one and it goes up to live on the island. They walk, play and sleep, and they react to you.',
    tap: 'Tap one and it goes up to live on the island. They walk, play and sleep, and they react to you.',
    here: 'Lives on the island',
    moved: 'now lives on your island',
    draw: 'Or draw your own. It takes no code.',
    guide: links.petPacks,
  },
  private: {
    title: 'It keeps to itself',
    items: [
      ['No account, no advertising, no telemetry.', ''],
      ['It goes online only if you ask it to.', 'It looks for a new version, and never downloads anything by itself.'],
      ['It doesn’t know what you type.', 'It doesn’t look at your screen or read your notifications either.'],
      ['At rest it takes under 0.1% of the processor.', 'Memory, about 40 MB, or 65 once you have used the panel.'],
      ['Every line is public.', 'And it needs no administrator rights.'],
    ],
  },
  install: {
    title: 'It isn’t out yet, but you can build it',
    text: 'Version 0.1.0 is written and being tested. Until there’s a download, your own computer builds it.',
    steps: [
      { text: 'Open PowerShell and get the code. You need Git.', code: `git clone ${links.repo}.git; cd PetNotch\\windows` },
      { text: 'Get ready. If you don’t have the .NET 10 SDK, this adds it, only for your user.', code: 'scripts\\setup.ps1 -InstallSdk' },
      { text: 'Build it and open it.', code: 'scripts\\run.ps1' },
      { text: 'Look up. It’s already there.' },
    ],
    copy: 'Copy', copied: 'Copied',
    needs: 'You need Windows 11, 64-bit.',
    notes: [{ text: 'Is PowerShell stopping you? Here’s the guide.', to: links.build }, { text: 'On a Mac? That version is out.', to: pages.en.mac }],
  },
  questions: {
    title: 'Questions',
    items: [
      { q: 'What is PetNotch for Windows?', a: 'A free, open source app for Windows 11: a small island at the top of the screen with music, volume, timers and reminders, and a pixel art pet that lives in it. Angelfmoncada makes it, and it’s still being tested.' },
      { q: 'Will it work on my computer?', a: 'On Windows 11, 64-bit. Windows 10 22H2 should work too, but nobody has tried it yet, and there’s nothing for ARM. So far it has only been used on one desktop computer, so if something looks off on yours,', link: { text: 'tell us', to: links.issues } },
      { q: 'Is it free?', a: 'Yes. It’s open source under the MIT license, pets included.' },
      { q: 'When will there be a download?', a: 'There’s no date: it’s made in free time. What’s missing is trying it on laptops, with several monitors and on Windows 10.', link: { text: 'You can help with that', to: links.checklist } },
      { q: 'Will it slow my computer down?', a: 'At rest it takes under 0.1% of the processor and about 40 MB of memory. While nothing moves, nothing is drawn.', link: { text: 'Here are the measurements', to: links.measures } },
      { q: 'What can it see?', a: 'The volume, the song that’s playing, the battery, the name of your network and your Bluetooth devices. None of that leaves your computer.' },
      { q: 'Will it get in the way?', a: 'It never takes the focus from what you’re doing, and it hides when something is in full screen. You can change its size and place, or move it to another monitor.' },
      { q: 'Is it the same as the one for Mac?', a: 'Same idea and same five pets, but two different apps. This one floats, and also shows the volume, your devices and how your computer is doing. The one for Mac lives around the camera, records the screen and tells you when a task ends.', link: { text: 'Have a look', to: pages.en.mac } },
      { q: 'Can I draw my own pet?', a: 'Yes, and it takes no code: a folder with its pictures and a small file that describes them. The format is the same as on a Mac.', link: { text: 'Here’s how', to: links.petPacks } },
      { q: 'How do I remove it?', a: 'Right-click the island, choose Exit, and delete the folder you downloaded. Its settings are in there too.' },
    ],
  },
  footer: { scene: 'The pets that aren’t on the island, asleep on the floor.' },
} as const;
