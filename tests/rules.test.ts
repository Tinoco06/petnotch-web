import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

// Las reglas del proyecto que se pueden comprobar solas. El porqué de cada una, en CLAUDE.md.
const root = new URL('..', import.meta.url).pathname;
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const files = (folder: string): string[] => readdirSync(join(root, folder), { withFileTypes: true })
  .flatMap((entry) => (entry.isDirectory() ? files(join(folder, entry.name)) : [join(folder, entry.name)]));
const sources = files('src').filter((path) => /\.(astro|css|ts)$/.test(path));

test('no hay degradados', () => {
  for (const path of sources) assert.doesNotMatch(read(path), /(linear|radial|conic)-gradient|<(linear|radial)Gradient/, path);
});

test('no se pide nada a otro sitio al cargar', () => {
  // Los enlaces se pueden pulsar; imágenes, letras, estilos y código, de casa.
  for (const path of sources) assert.doesNotMatch(read(path), /(src|srcset)=["'{`]*https?:|@import\s+url|url\(["']?https?:|fetch\(/, path);
});

test('no se nombra lo que es marca de otros', () => {
  for (const path of sources.filter((path) => path.startsWith('src/texts'))) assert.doesNotMatch(read(path), /Dynamic Island/i, path);
});

test('cada botón de la demo y cada fila de la lista los sabe enseñar su sistema', () => {
  for (const [text, front] of [['src/texts/mac.ts', 'src/lib/notch.ts'], ['src/texts/windows.ts', 'src/lib/island.ts']]) {
    const known = read(front), show = known.slice(known.indexOf('  show(id: string'), known.indexOf('\n  }\n', known.indexOf('  show(id: string')));
    const ids = [...read(text).matchAll(/\{ id: '(\w+)'/g)].map(([, id]) => id);
    assert.ok(ids.length >= 10, text);
    for (const id of ids) assert.ok(show.includes(`case '${id}':`), `${front} no enseña «${id}»`);
  }
});

test('cada mascota está una sola vez en la primera pantalla', () => {
  // Al pasar de Mac a Windows vuelan a su sitio. Con una repetida, el navegador se salta la transición entera sin decir nada.
  const homes = [...read('src/texts/index.ts').matchAll(/lives: '(\w+)', plays: \[(.*?)\]/g)].map(([, lives, plays]) => [lives, ...plays.match(/\w+/g)!]);
  assert.equal(homes.length, 2);
  for (const pets of homes) assert.equal(new Set(pets).size, 5, pets.join(', '));
});

test('las capturas del panel de Windows miden lo que dice el código', () => {
  const heights = Object.fromEntries([...read('src/lib/island.ts').match(/const pages = \{(.*?)\}/)![1].matchAll(/(\w+): (\d+)/g)].map(([, name, tall]) => [name, Number(tall)]));
  assert.deepEqual(Object.keys(heights).sort(), ['calendar', 'computer', 'focus', 'now']);
  for (const [name, tall] of Object.entries(heights)) {
    const data = readFileSync(join(root, `public/windows/panel-${name}.webp`));
    // Con transparencia, el ancho y el alto van en el bloque VP8X, menos uno y en tres bytes.
    assert.equal(data.toString('latin1', 12, 16), 'VP8X', `panel-${name} no tiene las esquinas transparentes`);
    const [width, height] = [data.readUIntLE(24, 3) + 1, data.readUIntLE(27, 3) + 1];
    assert.ok(Math.abs(height / width - tall / 455) < 0.004, `panel-${name}: ${width}×${height}, y se esperaba la proporción de 455×${tall}`);
    assert.ok(width >= 910, `panel-${name}: ${width} de ancho, y hace falta el doble de 455`);
  }
});

test('lo que se ve en buscadores y al compartir está completo y cabe', () => {
  for (const [path, image] of [['src/texts/mac.ts', 'share.png'], ['src/texts/windows.ts', 'share-windows.png']]) {
    const text = read(path), [, title, description] = text.match(/\n  title: '(.*)',\n  description: '(.*)',/)!;
    // Más largos, Google los corta.
    assert.ok(title.length <= 60, `${path}: título de ${title.length}`);
    assert.ok(description.length >= 110 && description.length <= 160, `${path}: descripción de ${description.length}`);
    assert.match(text, /share: \{ title: '.+', alt: '.+' \}/, path);
    // Un PNG dice su tamaño en los bytes 16 a 24. Con más de 600 KB, WhatsApp no enseña la imagen.
    const data = readFileSync(join(root, 'public', image));
    assert.deepEqual([data.readUInt32BE(16), data.readUInt32BE(20)], [1200, 630], image);
    assert.ok(data.length < 600_000, `${image}: ${data.length} bytes`);
  }
});

test('el icono para buscadores no es un SVG, que Google no admite', () => {
  assert.match(read('src/components/Page.astro'), /rel="icon" type="image\/png"/);
  const data = readFileSync(join(root, 'public/icon-96.png'));
  assert.deepEqual([data.readUInt32BE(16), data.readUInt32BE(20)], [96, 96]);
});
