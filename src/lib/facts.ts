import { homes, links, shared, texts, type Os } from '../texts';

/** Lo que se cuenta a buscadores, a las IA y a quien recibe el enlace. Sale de los textos de la página: nada que no se lea en ella. */

const base = import.meta.env.BASE_URL.replace(/\/$/, '');
/** Dónde está cada página, y la imagen con la que se comparte: scripts/share.mjs. */
export const places = {
  mac: { path: `${base}/`, share: `${base}/share.png` },
  windows: { path: `${base}/windows/`, share: `${base}/share-windows.png` },
} as const;

const apps = {
  mac: { system: 'macOS 26 or later', by: { name: 'Tinoco06', url: links.tinoco } },
  windows: { system: 'Windows 11', by: { name: 'Angelfmoncada', url: links.angel } },
} as const;

type Item = { q: string; a: string; link?: { text: string; to: string } };
const answer = ({ a, link }: Item) => (link ? `${a} ${link.text}.` : a);

/** Datos en el formato de schema.org. */
export function data(os: Os, site: URL) {
  const t = texts[os], at = (path: string) => new URL(path, site).href, page = at(places[os].path), { system, by } = apps[os];
  const app = {
    '@type': 'SoftwareApplication', '@id': `${page}#app`, name: os === 'mac' ? 'PetNotch' : 'PetNotch for Windows', url: page, description: t.description, image: at(places[os].share),
    applicationCategory: 'DesktopEnhancementApplication', operatingSystem: system, softwareRequirements: t.install.needs, isAccessibleForFree: true, license: links.license,
    offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' }, author: { '@type': 'Person', ...by }, downloadUrl: links.repo, sameAs: [links.repo],
  };
  const questions = {
    '@type': 'FAQPage', '@id': `${page}#questions`,
    mainEntity: t.questions.items.map((item) => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: answer(item) } })),
  };
  // Con esto Google sabe cómo se llama la web. Solo vale en la principal.
  const website = { '@type': 'WebSite', '@id': `${page}#site`, name: 'PetNotch', alternateName: 'Pet Notch', url: page, inLanguage: 'en' };
  return { '@context': 'https://schema.org', '@graph': os === 'mac' ? [website, app, questions] : [app, questions] };
}

/** La web en texto, para los asistentes que lo buscan: llmstxt.org. */
export function plain(site: URL) {
  const at = (path: string) => new URL(path, site).href, { mac, windows } = texts;
  const list = (items: readonly Item[]) => items.map((item) => `### ${item.q}\n\n${item.a}${item.link ? ` [${item.link.text}](${new URL(item.link.to, site).href}).` : ''}`).join('\n\n');
  const steps = (items: readonly { text: string; code?: string }[]) => items.map(({ text, code }, i) => `${i + 1}. ${text}${code ? `\n   \`${code}\`` : ''}`).join('\n');
  const pets = [homes.mac.lives, ...homes.mac.plays].map((id) => `- ${id[0].toUpperCase()}${id.slice(1)}: ${shared.lines[id]}`).join('\n');
  return `# PetNotch

> ${mac.description}

Two apps with the same idea and the same five pets. The one for Mac is out. The one for Windows is still being tested.

- [PetNotch for Mac](${at(places.mac.path)}): the page, with a notch that works
- [PetNotch for Windows](${at(places.windows.path)}): the page, with an island that works
- [Source code](${links.repo}): Swift for the Mac, C# for Windows, MIT license

## What it does on a Mac

- ${mac.charge.title}. ${mac.charge.text}
- ${mac.focus.title}. ${mac.focus.text} ${mac.focus.reminders}
- ${mac.tasks.title}. ${mac.tasks.text.map(({ text, ...rest }) => text + ('after' in rest ? rest.after : '')).join('')}
${mac.more.items.map(({ name, text }) => `- ${name}. ${text}`).join('\n')}

## The pets

${pets}

## Privacy

${mac.private.items.map((line) => `- ${line.filter(Boolean).join(' ')}`).join('\n')}

## Install it on a Mac

${mac.install.needs}

${steps(mac.install.steps)}

## Questions about the Mac version

${list(mac.questions.items)}

## Questions about the Windows version

${windows.description}

${list(windows.questions.items)}
`;
}
