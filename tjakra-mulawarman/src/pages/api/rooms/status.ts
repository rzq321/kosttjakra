import type { APIRoute } from 'astro';
import { prisma } from '../../../lib/prisma';
import { getAdminSession } from '../../../lib/auth';

export const PATCH: APIRoute = async ({ request, cookies }) => {
  const session = getAdminSession(cookies);
  if (!session) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  try {
    const { roomId, status } = await request.json();
    const ROOM_STATUSES = ['AVAILABLE', 'BOOKED', 'OCCUPIED', 'MAINTENANCE'];
    if (!roomId || !ROOM_STATUSES.includes(String(status))) {
      return new Response(JSON.stringify({ error: 'roomId dan status yang valid wajib diisi' }), { status: 400 });
    }

    await prisma.room.update({
      where: { id: String(roomId) },
      data: { status },
    });

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
};
