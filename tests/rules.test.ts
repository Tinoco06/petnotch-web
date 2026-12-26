import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { places } from '../src/lib/facts.ts';
import { homes, langs, pages, texts } from '../src/texts/index.ts';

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

/** Todas las frases de un texto, con el camino que lleva a cada una. */
const phrases = (value: unknown, path = ''): [string, string][] => (typeof value === 'string' ? [[path, value]]
  : value && typeof value === 'object' ? Object.entries(value).flatMap(([key, inner]) => phrases(inner, `${path}.${key}`)) : []);

test('en español no queda nada en inglés', () => {
  // Lo que se escribe igual: nombres, órdenes, direcciones, y lo que usa el código por dentro.
  const isSame = (path: string, text: string) => /\.(id|icon|kind|code|to|guide|github)$/.test(path) || /^(PetNotch|Bluetooth|Madrid|npm .+|[,. ]*)$/.test(text);
  for (const part of ['mac', 'windows', 'shared', 'demo'] as const) {
    const spanish = new Map(phrases(texts.es[part]));
    for (const [path, text] of phrases(texts.en[part])) {
      assert.ok(spanish.get(path) !== undefined, `${part}${path} falta en español`);
      if (!isSame(path, text)) assert.notEqual(spanish.get(path), text, `${part}${path} sigue en inglés`);
    }
  }
});

test('un texto no lleva a la página en el otro idioma', () => {
  for (const lang of langs) for (const os of ['mac', 'windows'] as const) {
    const others = langs.filter((other) => other !== lang).flatMap((other) => Object.values(pages[other]));
    for (const [path, text] of phrases(texts[lang][os])) assert.ok(!others.includes(text), `${lang} ${os}${path}: ${text}`);
  }
});

test('cada botón de la demo y cada fila de la lista los sabe enseñar su sistema', () => {
  for (const [os, front] of [['mac', 'src/lib/notch.ts'], ['windows', 'src/lib/island.ts']] as const) {
    const known = read(front), show = known.slice(known.indexOf('  show(id: string'), known.indexOf('\n  }\n', known.indexOf('  show(id: string')));
    for (const lang of langs) {
      const { try: { actions }, more: { items } } = texts[lang][os];
      for (const { id } of [...actions, ...items]) assert.ok(show.includes(`case '${id}':`), `${front} no enseña «${id}»`);
    }
  }
});

test('cada mascota está una sola vez en la primera pantalla', () => {
  // Al pasar de Mac a Windows vuelan a su sitio. Con una repetida, el navegador se salta la transición entera sin decir nada.
  for (const { lives, plays } of Object.values(homes)) assert.equal(new Set([lives, ...plays]).size, 5, plays.join(', '));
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
  const seen = new Set<string>();
  for (const lang of langs) for (const os of ['mac', 'windows'] as const) {
    const { title, description, share } = texts[lang][os], where = `${lang} ${os}`;
    // Más largos, Google los corta.
    assert.ok(title.length <= 60, `${where}: título de ${title.length}`);
    assert.ok(description.length >= 110 && description.length <= 160, `${where}: descripción de ${description.length}`);
    assert.ok(share.title && share.alt, where);
    seen.add(title).add(description);
    // Un PNG dice su tamaño en los bytes 16 a 24. Con más de 600 KB, WhatsApp no enseña la imagen.
    const image = places[lang][os].share, data = readFileSync(join(root, 'public', image));
    assert.deepEqual([data.readUInt32BE(16), data.readUInt32BE(20)], [1200, 630], image);
    assert.ok(data.length < 600_000, `${image}: ${data.length} bytes`);
  }
  assert.equal(seen.size, 8, 'cada página dice lo suyo');
});

test('cada página dice a Google cuál es la misma en el otro idioma', () => {
  const page = read('src/components/Page.astro');
  assert.match(page, /rel="alternate" hreflang=\{code\}/);
  assert.match(page, /hreflang="x-default"/);
  // Sin esta etiqueta se pierde Search Console.
  assert.match(page, /google-site-verification/);
});

test('el icono para buscadores no es un SVG, que Google no admite', () => {
  assert.match(read('src/components/Page.astro'), /rel="icon" type="image\/png"/);
  const data = readFileSync(join(root, 'public/icon-96.png'));
  assert.deepEqual([data.readUInt32BE(16), data.readUInt32BE(20)], [96, 96]);
});
