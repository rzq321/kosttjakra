import type { APIRoute } from 'astro';
import { prisma } from '../../../../lib/prisma';
import { slugify } from '../../../../lib/format';

export const PATCH: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const id = String(body.id || '').trim();
    if (!id) {
      return new Response(JSON.stringify({ error: 'id artikel wajib diisi.' }), { status: 400 });
    }

    const existing = await prisma.article.findUnique({ where: { id } });
    if (!existing) {
      return new Response(JSON.stringify({ error: 'Artikel tidak ditemukan.' }), { status: 404 });
    }

    const data: Record<string, unknown> = {};
    if (body.title !== undefined) {
      const title = String(body.title).trim();
      if (!title) throw new Error('Judul artikel tidak boleh kosong.');
      data.title = title;
    }
    if (body.slug !== undefined) {
      const nextSlug = slugify(String(body.slug));
      if (nextSlug !== existing.slug) {
        const dup = await prisma.article.findUnique({ where: { slug: nextSlug } });
        if (dup && dup.id !== id) throw new Error('Slug URL sudah digunakan artikel lain.');
      }
      data.slug = nextSlug;
    }
    if (body.excerpt !== undefined) data.excerpt = String(body.excerpt).trim() || null;
    if (body.content_md !== undefined) {
      const content_md = String(body.content_md).trim();
      if (!content_md) throw new Error('Konten Markdown tidak boleh kosong.');
      data.content_md = content_md;
    }
    if (body.thumbnail_url !== undefined) data.thumbnail_url = String(body.thumbnail_url).trim() || null;
    if (body.category !== undefined) data.category = String(body.category).trim() || 'Edukasi Investasi';
    if (body.seo_title !== undefined) data.seo_title = String(body.seo_title).trim() || null;
    if (body.seo_desc !== undefined) data.seo_desc = String(body.seo_desc).trim() || null;
    if (body.is_published !== undefined) {
      data.is_published = Boolean(body.is_published);
      if (data.is_published && !existing.published_at) {
        data.published_at = new Date();
      }
    }

    const article = await prisma.article.update({ where: { id }, data: data as any });
    return new Response(JSON.stringify({ success: true, article }), { status: 200 });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message || 'Gagal memperbarui artikel.' }), { status: 400 });
  }
};
