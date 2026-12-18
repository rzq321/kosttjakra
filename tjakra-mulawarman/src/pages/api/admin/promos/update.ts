import type { APIRoute } from 'astro';
import { prisma } from '../../../../lib/prisma';

export const PATCH: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const id = String(body.id || '').trim();
    if (!id) {
      return new Response(JSON.stringify({ error: 'id promo wajib diisi.' }), { status: 400 });
    }

    const data: Record<string, unknown> = {};
    if (body.title !== undefined) {
      const title = String(body.title).trim();
      if (!title) throw new Error('Judul promo tidak boleh kosong.');
      data.title = title;
    }
    if (body.subtitle !== undefined) data.subtitle = String(body.subtitle).trim() || null;
    if (body.badgeText !== undefined) data.badgeText = String(body.badgeText).trim() || null;
    if (body.imageUrl !== undefined) data.imageUrl = String(body.imageUrl).trim() || null;
    if (body.clusterSlug !== undefined) data.clusterSlug = String(body.clusterSlug).trim() || null;
    if (body.ctaLabel !== undefined) data.ctaLabel = String(body.ctaLabel).trim() || null;
    if (body.ctaUrl !== undefined) data.ctaUrl = String(body.ctaUrl).trim() || null;
    if (body.startDate !== undefined) {
      const d = new Date(String(body.startDate));
      if (Number.isNaN(d.getTime())) throw new Error('Tanggal mulai tidak valid.');
      data.startDate = d;
    }
    if (body.endDate !== undefined) {
      const d = new Date(String(body.endDate));
      if (Number.isNaN(d.getTime())) throw new Error('Tanggal selesai tidak valid.');
      data.endDate = d;
    }
    if (body.isActive !== undefined) data.isActive = Boolean(body.isActive);

    const promo = await prisma.monthlyPromo.update({ where: { id }, data: data as any });
    return new Response(JSON.stringify({ success: true, promo }), { status: 200 });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message || 'Gagal memperbarui promo.' }), { status: 400 });
  }
};
