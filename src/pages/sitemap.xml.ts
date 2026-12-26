import type { APIRoute } from 'astro';
import { places } from '../lib/facts';

/** Las páginas que hay, para los buscadores. Cada una ya dice cuál es su otra versión: ver Page.astro. */
export const GET: APIRoute = ({ site }) => new Response(
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.values(places).flatMap((systems) => Object.values(systems)).map(({ path }) => `  <url><loc>${new URL(path, site).href}</loc></url>`).join('\n')}\n</urlset>\n`,
  { headers: { 'Content-Type': 'application/xml' } },
);
