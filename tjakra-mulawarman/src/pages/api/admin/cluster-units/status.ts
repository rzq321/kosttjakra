import type { APIRoute } from 'astro';
import { prisma } from '../../../../lib/prisma';

const VALID_STATUSES = ['AVAILABLE', 'BOOKED', 'SOLD'];

export const PATCH: APIRoute = async ({ request }) => {
  try {
    const { id, status, notes, price } = await request.json();
    if (!id || !VALID_STATUSES.includes(String(status))) {
      return new Response(JSON.stringify({ error: 'id dan status unit yang valid (AVAILABLE/BOOKED/SOLD) wajib diisi.' }), {
        status: 400,
      });
    }

    const data: Record<string, unknown> = { status: String(status) };
    if (notes !== undefined) data.notes = String(notes).trim() || null;
    if (price !== undefined && price !== '' && price !== null) {
      const p = Number(String(price).replace(/[^\d]/g, ''));
      if (Number.isFinite(p) && p > 0) data.price = BigInt(Math.round(p));
    }

    const updated = await prisma.clusterUnit.update({
      where: { id: String(id) },
      data: data as any,
    });

    return new Response(
      JSON.stringify({
        success: true,
        unit: { ...updated, price: updated.price != null ? Number(updated.price) : null },
      }),
      { status: 200 }
    );
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message || 'Gagal memperbarui status unit siteplan.' }), { status: 400 });
  }
};
