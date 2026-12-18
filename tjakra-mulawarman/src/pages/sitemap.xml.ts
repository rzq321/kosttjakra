import type { APIRoute } from 'astro';
import { prisma } from '../lib/prisma';
import { CLUSTERS } from '../lib/clusters';

export const prerender = false;

function xmlEscape(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = async ({ url }) => {
  const origin = url.origin;

  const staticPaths = [
    { path: '/', priority: '1.0', changefreq: 'daily' },
    { path: '/investasi', priority: '0.9', changefreq: 'weekly' },
    ...CLUSTERS.map((c) => ({
      path: `/investasi/${c.slug}`,
      priority: '0.9',
      changefreq: 'weekly',
    })),
    { path: '/kost', priority: '0.9', changefreq: 'daily' },
    { path: '/blog', priority: '0.8', changefreq: 'weekly' },
  ];

  const dynamicEntries: { loc: string; lastmod?: string; priority: string; changefreq: string }[] = [];

  try {
    const properties = await prisma.kostProperty.findMany({
      where: { isPublished: true, isVerified: true },
      select: { slug: true, updatedAt: true },
    });
    for (const p of properties) {
      dynamicEntries.push({
        loc: `${origin}/kost/${p.slug}`,
        lastmod: p.updatedAt.toISOString(),
        priority: '0.8',
        changefreq: 'daily',
      });
    }
  } catch {
    // Abaikan jika database belum tersedia saat build/preview
  }

  try {
    const articles = await prisma.article.findMany({
      where: { is_published: true },
      select: { slug: true, updatedAt: true, published_at: true },
    });
    for (const a of articles) {
      dynamicEntries.push({
        loc: `${origin}/blog/${a.slug}`,
        lastmod: (a.updatedAt || a.published_at || new Date()).toISOString(),
        priority: '0.7',
        changefreq: 'monthly',
      });
    }
  } catch {
    // Abaikan jika tabel Article belum dimigrasi
  }

  const allUrls = [
    ...staticPaths.map((s) => ({
      loc: `${origin}${s.path}`,
      lastmod: undefined as string | undefined,
      priority: s.priority,
      changefreq: s.changefreq,
    })),
    ...dynamicEntries,
  ].filter((u) => !u.loc.includes('/admin') && !u.loc.includes('/api/'));

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls
  .map(
    (u) => `  <url>
    <loc>${xmlEscape(u.loc)}</loc>${u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ''}
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
