// Trae las capturas del panel de Windows: las comprueba y las guarda en WebP. Qué tienen que enseñar: docs/WINDOWS.md.
// Uso: npm run shots -- <carpeta con panel-now.png, panel-focus.png, panel-calendar.png y panel-computer.png>
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import sharp from 'sharp';

const root = new URL('..', import.meta.url).pathname;
const folder = process.argv[2] && resolve(process.argv[2]);
if (!folder) throw new Error('Falta la carpeta: npm run shots -- <carpeta>');

const code = join(root, 'src/lib/island.ts');
let island = readFileSync(code, 'utf8');
const problems = [], shots = [];

for (const name of ['now', 'focus', 'calendar', 'computer']) {
  const path = join(folder, `panel-${name}.png`);
  if (!existsSync(path)) { problems.push(`Falta panel-${name}.png`); continue; }
  const image = sharp(path), { width, height, hasAlpha } = await image.metadata();
  const corner = hasAlpha ? (await sharp(path).ensureAlpha().extract({ left: 0, top: 0, width: 1, height: 1 }).raw().toBuffer())[3] : 255;
  if (width < 910) problems.push(`panel-${name}: ${width} de ancho. Hacen falta 910 o más: el doble de 455`);
  if (corner > 8) problems.push(`panel-${name}: las esquinas no son transparentes`);
  shots.push({ name, path, tall: Math.round((height / width) * 455) });
}
if (problems.length) throw new Error(problems.join('\n'));

for (const { name, path, tall } of shots) {
  writeFileSync(join(root, `public/windows/panel-${name}.webp`), await sharp(path).resize({ width: 1365, withoutEnlargement: true }).webp({ quality: 92, alphaQuality: 100 }).toBuffer());
  // La isla se abre con el alto de la imagen.
  island = island.replace(new RegExp(`(const pages = \\{.*?${name}: )\\d+`), `$1${tall}`);
  console.log(`panel-${name}: 455×${tall}`);
}
writeFileSync(code, island);
