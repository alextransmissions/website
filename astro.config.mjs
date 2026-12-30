import { defineConfig } from 'astro/config';

export default defineConfig({
  // Cuando haya dominio, ponerlo aquí (ej. 'https://alextransmissions.com'). Lo necesitan: canonical, hreflang,
  // la imagen para compartir (og:image debe ser URL completa), sitemap.xml y robots.txt.
  // site: 'https://alextransmissions.com',
  i18n: {
    locales: ['es', 'en'],
    defaultLocale: 'es',
    routing: { prefixDefaultLocale: false },
  },
});
