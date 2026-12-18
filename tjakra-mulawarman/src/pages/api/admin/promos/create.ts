import type { APIRoute } from 'astro';
import { prisma } from '../../../../lib/prisma';

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const title = String(body.title || '').trim();
    const startDateRaw = String(body.startDate || '').trim();
    const endDateRaw = String(body.endDate || '').trim();

    if (!title || !startDateRaw || !endDateRaw) {
      return new Response(JSON.stringify({ error: 'Judul promo, tanggal mulai, dan tanggal selesai wajib diisi.' }), { status: 400 });
    }

    const startDate = new Date(startDateRaw);
    const endDate = new Date(endDateRaw);
    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime()) || endDate < startDate) {
      return new Response(JSON.stringify({ error: 'Rentang tanggal promo tidak valid.' }), { status: 400 });
    }

    const clusterSlug = String(body.clusterSlug || '').trim() || null;

    const promo = await prisma.monthlyPromo.create({
      data: {
        title,
        subtitle: String(body.subtitle || '').trim() || null,
        badgeText: String(body.badgeText || '').trim() || null,
        imageUrl: String(body.imageUrl || '').trim() || null,
        clusterSlug,
        ctaLabel: String(body.ctaLabel || '').trim() || null,
        ctaUrl: String(body.ctaUrl || '').trim() || null,
        startDate,
        endDate,
        isActive: body.isActive === undefined ? true : Boolean(body.isActive),
      },
    });

    return new Response(JSON.stringify({ success: true, promo }), { status: 201 });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message || 'Gagal membuat promo bulanan.' }), { status: 400 });
  }
};
