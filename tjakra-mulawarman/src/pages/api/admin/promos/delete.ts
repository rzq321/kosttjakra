import type { APIRoute } from 'astro';
import { prisma } from '../../../../lib/prisma';

export const DELETE: APIRoute = async ({ request }) => {
  try {
    const { id } = await request.json();
    if (!id) {
      return new Response(JSON.stringify({ error: 'id promo wajib diisi.' }), { status: 400 });
    }
    await prisma.monthlyPromo.delete({ where: { id: String(id) } });
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message || 'Gagal menghapus promo.' }), { status: 400 });
  }
};
