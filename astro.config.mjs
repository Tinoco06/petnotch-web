import { defineConfig } from 'astro/config';

// Va en la raíz de su dominio, en Vercel y en local. Solo GitHub Pages la sirve dentro de una carpeta.
const { GITHUB_ACTIONS: isPages, VERCEL_PROJECT_PRODUCTION_URL: domain } = process.env;

export default defineConfig({
  site: domain ? `https://${domain}` : isPages ? 'https://tinoco06.github.io' : 'https://petnotch.site',
  base: isPages ? '/petnotch-web' : '/',
  devToolbar: { enabled: false },
});
