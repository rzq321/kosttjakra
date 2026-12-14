import type { APIRoute } from 'astro';
import { prisma } from '../../../lib/prisma';
import { getAdminSession } from '../../../lib/auth';
import { syncRoomToKostRoom } from '../../../lib/roomSync';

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

    await prisma.$transaction(async (tx) => {
      const room = await tx.room.update({
        where: { id: String(roomId) },
        data: { status },
      });
      await syncRoomToKostRoom(tx as any, room.roomNumber, room);
    });

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
};
