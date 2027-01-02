import type { mac as english } from '../en/mac.ts';
import type { Like } from '../like.ts';
import { links, pages } from '../links.ts';

/** La página de Mac, en español. */
export const mac: Like<typeof english> = {
  title: 'PetNotch: app gratis de notch para Mac, con mascota',
  description: 'Batería, temporizadores, recordatorios, música y avisos de Claude Code junto a la cámara de tu MacBook, con una mascota pixel art. Gratis y de código abierto.',
  share: { title: 'PetNotch: tu notch ya tiene mascota', alt: 'PetNotch, una mascota para tu notch. Dos ojos asoman en un notch negro, y debajo están Nori, Coco, Milo, Pipo y Tango.' },
  hero: {
    title: 'Tu notch ya tiene mascota',
    text: ['Batería, temporizadores, recordatorios y música junto a la cámara de tu MacBook.', 'Y alguien que vive al lado.'],
    install: 'Instalar PetNotch',
    more: 'Pruébalo aquí',
    needs: 'Gratis y de código abierto. Para Mac con chip de Apple y macOS 26.',
    scene: 'Nori, Coco, Pipo y Tango juegan con una pelota. Milo los mira desde al lado del notch.',
  },
  try: {
    title: 'Este funciona',
    text: 'Es el mismo notch que vas a tener. Haz clic en él, o haz que pase algo.',
    tap: 'Es el mismo notch que vas a tener. Tócalo, o haz que pase algo.',
    actions: [
      { id: 'charge', icon: 'bolt', text: 'Conectar el cargador' }, { id: 'timer', icon: 'timer', text: 'Poner 10 segundos' },
      { id: 'remind', icon: 'bell', text: 'Escribir un recordatorio' }, { id: 'song', icon: 'note', text: 'Poner una canción' },
      { id: 'task', icon: 'check', text: 'Terminar una tarea' }, { id: 'record', icon: 'record', text: 'Grabar la pantalla', stop: 'Parar de grabar' },
    ],
    note: 'Es una demo: aquí no se graba ni se envía nada.',
    device: 'Una MacBook con PetNotch',
  },
  charge: {
    title: 'Conéctala y mira el borde',
    text: 'Una luz verde sube por el lado de la pantalla y entra en el notch. Pon el cursor en el notch cuando quieras y verás cuánta batería te queda. Solo te avisa al 20 % y al 10 %.',
  },
  focus: {
    title: 'Se duerme mientras trabajas',
    text: 'Pon un temporizador y se queda en el notch, sin estorbar. También hay cronómetro y pomodoro. Enciende la luna y solo pasa lo importante: poca batería, un temporizador que termina, una tarea que te necesita.',
    reminders: 'Escribe los recordatorios como los dirías: “llamar a Ana mañana a las 9”.',
    scene: 'Milo, dormido.',
  },
  tasks: {
    title: 'Entérate cuando termine',
    text: [
      { text: 'Claude Code, una compilación, cualquier orden larga. El notch te dice cuándo ' }, { text: 'termina', kind: 'done', after: ',' },
      { text: ' cuándo ' }, { text: 'falla', kind: 'failed', after: '' }, { text: ' y cuándo ' }, { text: 'te necesita', kind: 'waiting', after: '.' },
      { text: ' Con un clic vuelves a ella.' },
    ],
    runs: {
      done: ['npm run build', 'Compilando mi-app…', 'Lista en 42 s'],
      failed: ['npm test', 'Probando mi-app…', 'Fallan 2 de 148 pruebas'],
      waiting: ['npm run deploy', 'Subiendo mi-app…', '¿La publico ya? (s/n)'],
    },
    link: 'Cómo conectarlo',
    scene: 'Pipo, celebrando con las alas en alto.',
  },
  more: {
    title: 'Y para el resto del día',
    point: 'Señala una y mira arriba.', tap: 'Sigue bajando y mira arriba.',
    items: [
      { id: 'song', name: 'Música', text: 'Lo que suena en Música o en Spotify, con sus botones. Tu mascota baila cuando empieza una canción.' },
      { id: 'calendar', name: 'Calendario', text: 'El mes de un vistazo, y la hora en hasta otras tres ciudades.' },
      { id: 'record', name: 'Grabar la pantalla', text: 'La pantalla entera o una sola ventana, con sonido, con tu voz, con los dos o sin nada.' },
      { id: 'remind', name: 'Atajos', text: 'Abre el panel, escribe un recordatorio o empieza a grabar desde cualquier app. Las teclas las eliges tú.' },
    ],
  },
  pets: {
    title: 'Elige quién se muda',
    text: 'Haz clic en una y sube a vivir junto al notch. Allá arriba, con un clic salta y con dos juega.',
    tap: 'Toca una y sube a vivir junto al notch. Allá arriba, tócala y salta. Tócala dos veces y juega.',
    here: 'Vive junto al notch',
    moved: 'ahora vive junto a tu notch',
    draw: 'O dibuja la tuya, sin programar.',
    guide: links.pets,
  },
  private: {
    title: 'No se mete en tus cosas',
    items: [
      ['Sin internet, sin cuenta y sin telemetría.', ''],
      ['Nunca mira tu pantalla.', 'Para grabar eliges tú qué, en la ventana del propio macOS.'],
      ['Pide dos permisos, y solo si los usas:', 'los botones de tu música, y tu voz en una grabación.'],
      ['En reposo gasta menos del 0.1 % del procesador.', 'De memoria, unos 15 MB, o 45 después de abrir Ajustes.'],
      ['Todo el código es público.', 'Léelo antes de instalarla.'],
    ],
  },
  install: {
    title: 'Se instala en más o menos un minuto',
    text: 'PetNotch se compila en tu propia Mac, así que no hay ninguna descarga en la que confiar a ciegas.',
    steps: [
      { text: 'Abre la Terminal. Si no tienes las herramientas de línea de comandos de Apple, que son gratis, instálalas y espera a que terminen.', code: 'xcode-select --install' },
      { text: 'Pega esto.', code: `git clone ${links.repo}.git; cd PetNotch && git pull && ./scripts/install.sh` },
      { text: 'Mira arriba. Ya está ahí.' },
    ],
    copy: 'Copiar', copied: 'Copiado',
    needs: 'Necesitas una Mac con chip de Apple y macOS 26 o posterior. Si no tiene notch, PetNotch dibuja uno.',
    notes: [{ text: '¿Usas Windows? Conoce la isla.', to: pages.es.windows }],
  },
  questions: {
    title: 'Preguntas',
    items: [
      { q: '¿Qué es PetNotch?', a: 'Una app de notch para Mac, gratis y de código abierto. Muestra la batería, los temporizadores, los recordatorios, la música y los avisos de tareas junto a la cámara, y al lado vive una mascota pixel art. Hay cinco para elegir: Milo, Coco, Nori, Pipo y Tango.' },
      { q: '¿Funciona en mi Mac?', a: 'En cualquier Mac con chip de Apple y macOS 26 o posterior. Si la tuya no tiene notch, como una MacBook Neo o una iMac, PetNotch dibuja uno en lo alto de la pantalla. Se usa a diario en una MacBook Air de 15 pulgadas y está menos probada en las demás, así que si en la tuya ves algo raro,', link: { text: 'cuéntanos', to: links.issues } },
      { q: '¿Es gratis?', a: 'Sí. Es de código abierto, con licencia MIT, y las mascotas también.' },
      { q: '¿Por qué hace falta la Terminal?', a: 'macOS bloquea las apps descargadas si su autor no le paga a Apple una cuenta de desarrollador. Una app compilada en tu propia Mac se abre con normalidad, y antes puedes leer cada línea.' },
      { q: '¿Gasta batería?', a: 'En reposo usa menos del 0.1 % del procesador. No se dibuja nada mientras la mascota está detrás del notch, y cuando se duerme deja de moverse a los 24 segundos, más o menos.' },
      { q: '¿Qué puede ver?', a: 'Lo que escribes en ella, y lo que tu Mac le dice a cualquier app: la batería, la hora, la canción que suena. No tiene acceso a tus archivos, a tu calendario ni a tu pantalla, y nunca se conecta a internet.' },
      { q: '¿Funciona a pantalla completa?', a: 'Ahí se esconde, y vuelve sola. Si prefieres que se quede, hay un interruptor en Ajustes.' },
      { q: '¿Puedo tener el notch sin la mascota, o la mascota sin el notch?', a: 'Las dos cosas. Cada uno tiene su interruptor.' },
      { q: '¿Puedo dibujar mi propia mascota?', a: 'Sí, y sin programar: una carpeta con sus dibujos y un archivo pequeño que los describe.', link: { text: 'Aquí te explicamos cómo', to: links.pets } },
      { q: '¿Hay una versión para Windows?', a: 'Sí, la hace Angelfmoncada y ya se puede descargar. Allí no hay notch, así que es una isla pequeña que flota en lo alto de la pantalla, con las mismas cinco mascotas.', link: { text: 'Échale un vistazo', to: pages.es.windows } },
      { q: '¿Cómo la quito?', a: 'Ciérrala desde su icono en la barra de menús y arrástrala de Aplicaciones a la Papelera. Si conectaste los avisos de tareas, quita también sus hooks.' },
    ],
  },
  footer: { scene: 'Las mascotas que no están junto al notch, dormidas en el suelo.' },
};
