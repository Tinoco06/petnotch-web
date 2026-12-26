import type { windows as english } from '../en/windows.ts';
import type { Like } from '../like.ts';
import { links, pages } from '../links.ts';

/** La página de Windows, en español. Las palabras de la app, las de `Strings.es.resx`. */
export const windows: Like<typeof english> = {
  title: 'PetNotch: isla estilo notch para Windows, con mascota',
  description: 'Música, volumen, temporizadores y recordatorios en una isla en lo alto de tu pantalla de Windows 11, con una mascota pixel art. Gratis y de código abierto.',
  share: { title: 'PetNotch para Windows: tu escritorio ya tiene mascota', alt: 'PetNotch para Windows, una isla pequeña con una mascota. Nori está de pie en una isla oscura, y debajo están Milo, Coco, Pipo y Tango.' },
  hero: {
    title: 'Tu escritorio ya tiene mascota',
    text: ['Música, volumen, temporizadores y recordatorios en una isla en lo alto de tu pantalla.', 'Y alguien que vive en ella.'],
    install: 'Consíguela antes',
    more: 'Pruébala aquí',
    needs: 'Gratis y de código abierto. Para Windows 11, y todavía en pruebas.',
    scene: 'Milo, Coco, Pipo y Tango juegan con una pelota. Nori los mira desde la isla.',
  },
  try: {
    title: 'Esta funciona',
    text: 'Es la misma isla que vas a tener. Haz clic en ella, o haz que pase algo.',
    tap: 'Es la misma isla que vas a tener. Tócala, o haz que pase algo.',
    actions: [
      { id: 'volume', icon: 'speaker', text: 'Subir el volumen' }, { id: 'headphones', icon: 'bluetooth', text: 'Conectar audífonos' },
      { id: 'song', icon: 'note', text: 'Poner una canción' }, { id: 'charge', icon: 'bolt', text: 'Conectar el cargador' },
      { id: 'timer', icon: 'clock', text: 'Poner 10 segundos' }, { id: 'remind', icon: 'bell', text: 'Ver un recordatorio' },
    ],
    note: 'Es una demo: aquí no se toca nada de tu computadora. El panel sale en inglés, pero la app también está en español.',
    device: 'Una laptop con Windows y PetNotch',
  },
  line: {
    title: 'Su suelo es tu progreso',
    text: 'Qué tan alto está el volumen, por dónde va la canción, cuánto falta: la línea bajo tu mascota se llena con lo que esté pasando. También avisa cuando se conecta un dispositivo, cuando enchufas el cargador o cuando se cae internet. Luego vuelve a su reposo.',
  },
  focus: {
    title: 'Se duerme mientras trabajas',
    text: 'Pon una cuenta atrás y se queda en la isla, sin estorbar. También hay cronómetro y pomodoro. En modo concentración solo aparece lo importante: poca batería, un temporizador que termina, un recordatorio.',
    reminders: 'Los recordatorios aparecen a su hora, y se pueden repetir.',
    scene: 'Milo, dormido.',
  },
  computer: {
    title: 'Mira cómo va tu computadora',
    text: 'Procesador, memoria, gráficos, disco y red. Solo mide mientras lo miras. Debajo, las herramientas de Windows y tus propios programas, a un clic.',
    scene: 'Pipo, de pie sobre la barra de la memoria.',
  },
  more: {
    title: 'Y para el resto del día',
    point: 'Señala una y mira arriba.', tap: 'Sigue bajando y mira arriba.',
    items: [
      { id: 'song', name: 'Música', text: 'Lo que suena, con su portada y sus botones, en cualquier reproductor que lo comparta con Windows.' },
      { id: 'calendar', name: 'Calendario', text: 'El mes de un vistazo, y la hora en hasta otras cuatro ciudades.' },
      { id: 'headphones', name: 'Bluetooth', text: 'Tus audífonos o tu mouse cuando se conectan, con su batería si la comparten.' },
      { id: 'network', name: 'Red', text: 'Te dice cuándo se cae la conexión, y cuándo vuelve.' },
    ],
  },
  pets: {
    title: 'Elige quién se muda',
    text: 'Haz clic en una y sube a vivir en la isla. Caminan, juegan y duermen, y reaccionan a lo que haces.',
    tap: 'Toca una y sube a vivir en la isla. Caminan, juegan y duermen, y reaccionan a lo que haces.',
    here: 'Vive en la isla',
    moved: 'ahora vive en tu isla',
    draw: 'O dibuja la tuya, sin programar.',
    guide: links.petPacks,
  },
  private: {
    title: 'No se mete en tus cosas',
    items: [
      ['Sin cuenta, sin publicidad y sin telemetría.', ''],
      ['Solo se conecta a internet si se lo pides.', 'Busca si hay una versión nueva, y nunca descarga nada por su cuenta.'],
      ['No sabe lo que escribes.', 'Tampoco mira tu pantalla ni lee tus notificaciones.'],
      ['En reposo gasta menos del 0.1 % del procesador.', 'De memoria, unos 40 MB, o 65 después de usar el panel.'],
      ['Todo el código es público.', 'Y no necesita permisos de administrador.'],
    ],
  },
  install: {
    title: 'Aún no ha salido, pero la puedes compilar',
    text: 'La versión 0.1.0 está escrita y en pruebas. Mientras no haya descarga, la compila tu propia computadora.',
    steps: [
      { text: 'Abre PowerShell y trae el código. Necesitas Git.', code: `git clone ${links.repo}.git; cd PetNotch\\windows` },
      { text: 'Prepárala. Si no tienes el SDK de .NET 10, esto lo añade, solo para tu usuario.', code: 'scripts\\setup.ps1 -InstallSdk' },
      { text: 'Compílala y ábrela.', code: 'scripts\\run.ps1' },
      { text: 'Mira arriba. Ya está ahí.' },
    ],
    copy: 'Copiar', copied: 'Copiado',
    needs: 'Necesitas Windows 11 de 64 bits.',
    notes: [{ text: '¿PowerShell no te deja? Aquí está la guía.', to: links.build }, { text: '¿Usas una Mac? Esa versión ya salió.', to: pages.es.mac }],
  },
  questions: {
    title: 'Preguntas',
    items: [
      { q: '¿Qué es PetNotch para Windows?', a: 'Una app gratis y de código abierto para Windows 11: una isla pequeña en lo alto de la pantalla con música, volumen, temporizadores y recordatorios, y una mascota pixel art que vive en ella. La hace Angelfmoncada, y todavía está en pruebas.' },
      { q: '¿Funciona en mi computadora?', a: 'En Windows 11 de 64 bits. En Windows 10 22H2 también debería, pero todavía no lo ha probado nadie, y para ARM no hay nada. Hasta ahora solo se ha usado en una computadora de escritorio, así que si en la tuya ves algo raro,', link: { text: 'cuéntanos', to: links.issues } },
      { q: '¿Es gratis?', a: 'Sí. Es de código abierto, con licencia MIT, y las mascotas también.' },
      { q: '¿Cuándo se podrá descargar?', a: 'No hay fecha: se hace en ratos libres. Falta probarla en laptops, con varios monitores y en Windows 10.', link: { text: 'Puedes ayudar con eso', to: links.checklist } },
      { q: '¿Hará más lenta mi computadora?', a: 'En reposo usa menos del 0.1 % del procesador y unos 40 MB de memoria. Mientras nada se mueve, no se dibuja nada.', link: { text: 'Aquí están las medidas', to: links.measures } },
      { q: '¿Qué puede ver?', a: 'El volumen, la canción que suena, la batería, el nombre de tu red y tus dispositivos Bluetooth. Nada de eso sale de tu computadora.' },
      { q: '¿Va a estorbar?', a: 'Nunca te quita el foco de lo que estás haciendo, y se esconde cuando hay algo a pantalla completa. Puedes cambiar su tamaño y su lugar, o pasarla a otro monitor.' },
      { q: '¿Es igual que la de Mac?', a: 'La misma idea y las mismas cinco mascotas, pero son dos apps distintas. Esta flota, y además muestra el volumen, tus dispositivos y cómo va tu computadora. La de Mac vive alrededor de la cámara, graba la pantalla y te avisa cuando termina una tarea.', link: { text: 'Échale un vistazo', to: pages.es.mac } },
      { q: '¿Puedo dibujar mi propia mascota?', a: 'Sí, y sin programar: una carpeta con sus dibujos y un archivo pequeño que los describe. El formato es el mismo que en Mac.', link: { text: 'Aquí te explicamos cómo', to: links.petPacks } },
      { q: '¿Cómo la quito?', a: 'Haz clic derecho en la isla, elige Salir y borra la carpeta que descargaste. Sus ajustes también están ahí.' },
    ],
  },
  footer: { scene: 'Las mascotas que no están en la isla, dormidas en el suelo.' },
};
