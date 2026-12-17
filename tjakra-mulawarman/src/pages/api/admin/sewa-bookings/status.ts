import type { APIRoute } from 'astro';
import { prisma } from '../../../../lib/prisma';
import { getAdminSession } from '../../../../lib/auth';
import { syncKostRoomStatusToRoom } from '../../../../lib/roomSync';

const VALID = ['PENDING', 'CONFIRMED', 'CHECKED_IN', 'CANCELLED'];
const ROOM_STATUS: Record<string, 'AVAILABLE' | 'BOOKED' | 'OCCUPIED'> = {
  // Pengajuan yang masuk langsung menahan kamar (status BOOKED sejak dibuat dari /sewa),
  // jadi status PENDING di panel juga harus tetap menahan kamar agar tidak terdouble-booking.
  PENDING: 'BOOKED',
  CONFIRMED: 'BOOKED',
  CHECKED_IN: 'OCCUPIED',
  CANCELLED: 'AVAILABLE',
};

export const PATCH: APIRoute = async ({ request, cookies }) => {
  const session = getAdminSession(cookies);
  if (!session) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  try {
    const { id, bookingStatus } = await request.json();
    if (!id || !VALID.includes(String(bookingStatus))) {
      return new Response(JSON.stringify({ error: 'id dan bookingStatus yang valid wajib diisi' }), { status: 400 });
    }

    await prisma.$transaction(async (tx) => {
      const booking = await tx.roomBooking.update({
        where: { id: String(id) },
        data: { bookingStatus: bookingStatus as any },
      });
      const kostRoom = await tx.kostRoom.findUnique({
        where: { id: booking.roomId },
        include: { property: true },
      });
      await tx.kostRoom.update({
        where: { id: booking.roomId },
        data: { availabilityStatus: ROOM_STATUS[String(bookingStatus)] },
      });
      if (kostRoom) {
        await syncKostRoomStatusToRoom(tx as any, kostRoom.property, kostRoom.roomNameOrNumber, ROOM_STATUS[String(bookingStatus)]);
      }
    });

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
};
