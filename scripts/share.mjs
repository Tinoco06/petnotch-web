// Dibuja lo que se ve al compartir cada página, en sus dos idiomas, y los iconos: public/share*.png, icon-96.png, apple-touch-icon.png y favicon.ico.
// Uso: npm run share   (hace falta Google Chrome, y un Mac para que la letra sea San Francisco)
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { drawings } from '../src/data/drawings.ts';

const root = new URL('..', import.meta.url).pathname, open = join(root, 'public');
const chrome = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
if (!existsSync(chrome)) throw new Error('Falta Google Chrome. Di dónde está con CHROME=…');
const pets = JSON.parse(readFileSync(join(root, 'src/data/pets.json'), 'utf8'));

/** Una mascota quieta. `px`: lo que mide un píxel de Milo; las de menos píxeles se dibujan mayores, como en la app. */
function sprite(id, clip, px, style = '') {
  const { canvas: [w, h], clips } = pets[id], { file, frames } = clips[clip], s = (px * Math.floor(66 / h)) / 3;
  const image = readFileSync(join(open, 'pets', id, file)).toString('base64');
  return `<i style="flex:none;width:${w * s}px;height:${h * s}px;background:url(data:image/png;base64,${image}) 0 0/${w * frames * s}px 100% no-repeat;image-rendering:pixelated;${style}"></i>`;
}
const ball = (s) => `<svg width="${6 * s}" height="${6 * s}" viewBox="0 0 6 6" shape-rendering="crispEdges">${readFileSync(join(open, 'icon.svg'), 'utf8').match(/<path.*\/>/s)[0]}</svg>`;
const eye = `<svg width="40" height="48" viewBox="0 0 5 6" shape-rendering="crispEdges"><path fill="#fff" d="M1 0h3v1h1v4H4v1H1V5H0V1h1z"/><path d="M1 1.5h2v3H1z"/><path fill="#fff" d="M2 1.5h1v1H2z"/></svg>`;

// La silueta del notch: arriba, dos curvas hacia fuera; abajo, dos esquinas redondas.
const notch = `<b class="edge"></b><b class="notch"><svg width="542" height="92"><path d="M0 0a11 11 0 0 1 11 11v54a27 27 0 0 0 27 27h466a27 27 0 0 0 27-27V11a11 11 0 0 1 11-11z"/></svg><u></u><span>${eye}${eye}</span></b>`;
const island = (time) => `<b class="island">${sprite('nori', 'idle', 4.5, 'position:absolute;left:34px;bottom:24px')}<em>${time}</em><s><s></s></s></b>`;
/** Lo de abajo, como en la página: el Dock de un Mac o la barra de tareas de Windows. */
const pixels = (name, size) => {
  const { art, ink } = drawings[name], rows = art.trim().split('\n').map((row) => row.trim());
  const dots = rows.flatMap((row, y) => [...row].map((letter, x) => (ink[letter] ? `<path fill="${ink[letter]}" d="M${x} ${y}h1v1h-1z"/>` : ''))).join('');
  return `<svg width="${rows[0].length * size}" height="${rows.length * size}" viewBox="0 0 ${rows[0].length} ${rows.length}" shape-rendering="crispEdges">${dots}</svg>`;
};
const apps = [['ball', '#fff', 5], ['paw', '#eea35c', 4], ['fish', '#4ac1c0', 4], ['note', '#f3927b', 4], ['bone', '#8fabc7', 4]].map(([name, ground, size]) => `<q style="background:${ground}">${pixels(name, size)}</q>`).join('');

const onMac = { sky: '#f9e3c2', ground: '#f2b573', tray: 'inset:10px auto 10px 50%;width:334px;translate:-50% 0;border-radius:22px;background:#fdf3e2', top: notch, cast: [['nori', 'sit'], ['coco', 'idle'], ['milo', 'idle'], ['pipo', 'idle'], ['tango', 'idle']] };
const onWindows = { sky: '#a0bad1', ground: '#e8f1f7', tray: 'inset:0', cast: [['milo', 'idle'], ['coco', 'idle'], ['pipo', 'idle'], ['tango', 'idle']] };
const cards = {
  'share-en.png': { ...onMac, line: 'A pet for your MacBook’s notch' },
  'share-es.png': { ...onMac, line: 'Una mascota para tu notch' },
  'share-windows-en.png': { ...onWindows, top: island('10:42 AM'), line: 'A small island with a pet in it, for Windows' },
  'share-windows-es.png': { ...onWindows, top: island('10:42 a.m.'), line: 'Una isla con mascota, para Windows' },
};
const page = ({ sky, ground, tray, top, line, cast }) => `<!doctype html><meta charset="utf-8"><style>
  * { margin: 0; box-sizing: border-box; }
  body { position: relative; width: 1200px; height: 630px; overflow: hidden; background: ${sky}; color: #282e48; font-family: system-ui; text-align: center; }
  /* La barra de menús, con el notch colgando. */
  .edge { position: absolute; inset: 0 0 auto; height: 92px; background: #fff; }
  .notch { position: absolute; top: 0; left: 50%; width: 542px; height: 92px; translate: -50% 0; }
  .notch > svg { position: absolute; inset: 0; }
  .notch u { position: absolute; top: 30px; left: 259px; width: 24px; height: 24px; border: 5px solid #10141f; border-radius: 50%; background: #1b2440; }
  .notch span { position: absolute; top: 18px; left: 337px; display: flex; gap: 15px; }
  .island { position: absolute; top: 26px; left: 50%; width: 504px; height: 126px; translate: -50% 0; border-radius: 63px; background: #171c23; }
  .island em { position: absolute; right: 46px; top: 32px; color: #f1f4f7; font: 600 40px/1.2 system-ui; font-variant-numeric: tabular-nums; }
  .island > s { position: absolute; left: 42px; right: 42px; bottom: 18px; height: 6px; border-radius: 3px; background: #5a5f66; }
  .island s s { display: block; width: 58%; height: 6px; border-radius: 3px; background: #f4b04f; }
  h1 { position: absolute; top: 158px; left: 0; right: 0; display: flex; align-items: baseline; justify-content: center; gap: 9px; font-size: 158px; font-weight: 700; line-height: 1; letter-spacing: -0.036em; }
  h1 svg { translate: 0 -1px; }
  p { position: absolute; top: 328px; left: 0; right: 0; font-size: 47px; font-weight: 550; line-height: 1.2; letter-spacing: -0.022em; }
  .cast { position: absolute; inset: auto 0 84px; display: flex; align-items: flex-end; justify-content: center; gap: ${cast.length > 4 ? 26 : 62}px; }
  .floor { position: absolute; inset: auto 0 0; height: 84px; background: ${ground}; }
  .floor div { position: absolute; display: flex; align-items: center; justify-content: center; gap: 14px; ${tray}; }
  q { display: grid; place-items: center; width: 48px; height: 48px; border-radius: 13px; quotes: none; }
</style>${top}<h1>PetNotch${ball(9)}</h1><p>${line}</p><div class="cast">${cast.map(([id, clip]) => sprite(id, clip, 6)).join('')}</div><div class="floor"><div>${apps}</div></div>`;

const folder = mkdtempSync(join(tmpdir(), 'petnotch-'));
try {
  for (const [name, card] of Object.entries(cards)) {
    const source = join(folder, 'card.html'), shot = join(folder, name);
    writeFileSync(source, page(card));
    const { status, stderr } = spawnSync(chrome, ['--headless', '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${join(folder, 'profile')}`, '--force-device-scale-factor=2', '--window-size=1200,630', `--screenshot=${shot}`, `file://${source}`], { encoding: 'utf8' });
    if (status !== 0 || !existsSync(shot)) throw new Error(stderr);
    // Dibujada al doble y reducida: los bordes salen más limpios. Con paleta pesa poco, y WhatsApp no admite más de 600 KB.
    const { width, height, size } = await sharp(shot).resize(1200, 630, { kernel: 'lanczos3' }).png({ palette: true, colours: 128, dither: 0, compressionLevel: 9 }).toFile(join(open, name));
    console.log(`${name}: ${width}×${height}, ${Math.round(size / 1024)} KB`);
  }
} finally { rmSync(folder, { recursive: true, force: true }); }

// Los iconos salen del mismo dibujo que icon.svg, a píxeles enteros.
const icon = (size, cell, ground) => {
  const edge = (size - cell * 6) / 2, path = readFileSync(join(open, 'icon.svg'), 'utf8').match(/<path.*\/>/s)[0];
  return sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" shape-rendering="crispEdges">${ground ? `<path fill="${ground}" d="M0 0h${size}v${size}H0z"/>` : ''}<g transform="translate(${edge} ${edge}) scale(${cell})">${path}</g></svg>`)).png({ compressionLevel: 9 }).toBuffer();
};
writeFileSync(join(open, 'icon-96.png'), await icon(96, 14));
writeFileSync(join(open, 'apple-touch-icon.png'), await icon(180, 22, '#e8f1f7'));
// Un .ico es una lista de imágenes; aquí, un PNG de 48.
const small = await icon(48, 7), head = Buffer.alloc(22);
head.writeUInt16LE(1, 2); head.writeUInt16LE(1, 4); head[6] = 48; head[7] = 48; head.writeUInt16LE(1, 10); head.writeUInt16LE(32, 12); head.writeUInt32LE(small.length, 14); head.writeUInt32LE(22, 18);
writeFileSync(join(open, 'favicon.ico'), Buffer.concat([head, small]));
console.log('icon-96.png, apple-touch-icon.png y favicon.ico');
