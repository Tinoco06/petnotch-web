// Copia los dibujos de las mascotas desde el repositorio de la app: allí se cambian, aquí solo se usan.
// Uso: npm run pets [carpeta de la app]   (por defecto, ../project_island)
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const app = resolve(process.argv[2] ?? '../project_island', 'Resources/Pets');
const target = resolve('public/pets');

await rm(target, { recursive: true, force: true });
const pets = {};
for (const name of (await readdir(app)).filter((name) => !name.startsWith('.'))) {
  const manifest = JSON.parse(await readFile(`${app}/${name}/manifest.json`, 'utf8'));
  const folder = `${target}/${manifest.id}`;
  await mkdir(folder, { recursive: true });
  // Varios clips pueden usar el mismo dibujo.
  for (const file of new Set(Object.values(manifest.clips).map((clip) => clip.file))) await cp(`${app}/${name}/${file}`, `${folder}/${file}`);
  pets[manifest.id] = { name: manifest.name, canvas: manifest.canvas, clips: manifest.clips };
}
await mkdir('src/data', { recursive: true });
await writeFile('src/data/pets.json', `${JSON.stringify(pets, null, 2)}\n`);
console.log(`Copiadas: ${Object.keys(pets).join(', ')}`);
