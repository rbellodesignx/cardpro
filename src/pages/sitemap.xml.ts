import type { APIRoute } from 'astro';
import { TEMPLATES } from '../lib/cards';

const STATIC_ROUTES = [
  '/',
  '/modelos',
  '/planes',
  '/solicitar',
  '/nosotros',
  '/faq',
  '/soporte',
  '/terminos',
  '/privacidad',
  '/ley-de-datos',
];

export const GET: APIRoute = async ({ url }) => {
  const origin = url.origin;
  const allPaths = [
    ...STATIC_ROUTES,
    ...TEMPLATES.map((t) => `/demo/${t.id}`),
  ];

  const today = new Date().toISOString().slice(0, 10);
  const items = allPaths
    .map((path) => {
      const loc = new URL(path, origin).toString();
      const priority = path === '/' ? '1.0' : path.startsWith('/planes') || path.startsWith('/modelos') ? '0.9' : '0.7';
      return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${priority}</priority>\n  </url>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</urlset>\n`;

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
