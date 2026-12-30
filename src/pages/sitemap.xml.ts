import type { APIRoute } from 'astro';

// Mapa del sitio con las dos versiones enlazadas entre sí (hreflang).
// Necesita `site` en astro.config.mjs; sin dominio no hay URLs absolutas que poner.
const PAGES = ['/', '/en/'];

export const GET: APIRoute = ({ site }) => {
  if (!site) return new Response('Falta configurar `site` en astro.config.mjs', { status: 404 });
  const url = (p: string) => new URL(p, site).href;
  const alts = `<xhtml:link rel="alternate" hreflang="es" href="${url('/')}"/><xhtml:link rel="alternate" hreflang="en" href="${url('/en/')}"/><xhtml:link rel="alternate" hreflang="x-default" href="${url('/')}"/>`;
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${PAGES.map((p) => `  <url><loc>${url(p)}</loc>${alts}</url>`).join('\n')}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};
