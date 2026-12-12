import type { APIRoute } from 'astro';
import { prisma } from '../../../lib/prisma';

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { visitorName, phone, visitDate, notes } = body;

    if (!visitorName || !phone || !visitDate) {
      return new Response(JSON.stringify({ error: 'Nama, WhatsApp, dan tanggal wajib diisi.' }), { status: 400 });
    }

    const visit = await prisma.visitSchedule.create({
      data: {
        visitorName,
        phone,
        visitDate: new Date(visitDate),
        notes: notes || '',
      },
    });

    return new Response(JSON.stringify({ success: true, visit }), { status: 201 });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
};
