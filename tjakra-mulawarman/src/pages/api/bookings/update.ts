import type { APIRoute } from 'astro';
import { prisma } from '../../../lib/prisma';
import { getAdminSession } from '../../../lib/auth';

export const PATCH: APIRoute = async ({ request, cookies }) => {
  const session = getAdminSession(cookies);
  if (!session) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  try {
    const { bookingId, action } = await request.json();

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      return new Response(JSON.stringify({ error: 'Booking tidak ditemukan' }), { status: 404 });
    }

    await prisma.$transaction(async (tx) => {
      if (action === 'CONFIRM') {
        await tx.booking.update({
          where: { id: bookingId },
          data: { status: 'CONFIRMED' },
        });
        await tx.room.update({
          where: { id: booking.roomId },
          data: { status: 'BOOKED' },
        });
      } else if (action === 'CHECK_IN') {
        await tx.booking.update({
          where: { id: bookingId },
          data: { status: 'CHECKED_IN' },
        });
        await tx.room.update({
          where: { id: booking.roomId },
          data: { status: 'OCCUPIED' },
        });
      } else if (action === 'CANCEL') {
        await tx.booking.update({
          where: { id: bookingId },
          data: { status: 'CANCELLED' },
        });
        await tx.room.update({
          where: { id: booking.roomId },
          data: { status: 'AVAILABLE' },
        });
      }
    });

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
};
