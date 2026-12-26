import type { APIRoute } from 'astro';
import { plain } from '../lib/facts';

/** La web en texto. Google no lo usa; algunos asistentes, sí. Se hace solo, con los textos de la página. */
export const GET: APIRoute = ({ site }) => new Response(plain(site!), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
