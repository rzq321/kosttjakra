import type { APIRoute } from 'astro';
import { prisma } from '../../../../lib/prisma';
import { slugify } from '../../../../lib/format';

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const title = String(body.title || '').trim();
    const content_md = String(body.content_md || '').trim();
    const customSlug = String(body.slug || '').trim();

    if (!title || !content_md) {
      return new Response(JSON.stringify({ error: 'Judul artikel dan konten Markdown wajib diisi.' }), { status: 400 });
    }

    let slug = slugify(customSlug || title);
    let suffix = 2;
    while (await prisma.article.findUnique({ where: { slug } })) {
      slug = `${slugify(customSlug || title)}-${suffix++}`;
    }

    const isPublished = body.is_published === undefined ? true : Boolean(body.is_published);
    const publishedAt = body.published_at ? new Date(String(body.published_at)) : isPublished ? new Date() : null;

    const article = await prisma.article.create({
      data: {
        slug,
        title,
        excerpt: String(body.excerpt || '').trim() || null,
        content_md,
        thumbnail_url: String(body.thumbnail_url || '').trim() || null,
        category: String(body.category || 'Edukasi Investasi').trim() || 'Edukasi Investasi',
        seo_title: String(body.seo_title || '').trim() || null,
        seo_desc: String(body.seo_desc || '').trim() || null,
        is_published: isPublished,
        published_at: publishedAt && !Number.isNaN(publishedAt.getTime()) ? publishedAt : null,
      },
    });

    return new Response(JSON.stringify({ success: true, article }), { status: 201 });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message || 'Gagal membuat artikel.' }), { status: 400 });
  }
};
