import type { APIRoute } from 'astro';
import { prisma } from '../../../lib/prisma';
import { syncRoomToKostRoom } from '../../../lib/roomSync';

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const {
      roomId,
      tenantName,
      tenantEmail,
      tenantPhone,
      institution,
      checkInDate,
      durationMonths,
      notes,
    } = body;

    if (!roomId || !tenantName || !tenantPhone || !checkInDate || !durationMonths) {
      return new Response(
        JSON.stringify({ error: 'Data wajib (Kamar, Nama, WhatsApp, Tanggal Masuk, Durasi) harus diisi.' }),
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const room = await tx.room.findUnique({ where: { id: roomId } });

      if (!room) throw new Error('Unit kamar tidak ditemukan.');
      if (room.status !== 'AVAILABLE') {
        throw new Error('Maaf, unit kamar ini baru saja dipesan atau sedang tidak tersedia.');
      }

      const months = Number(durationMonths);
      const totalAmount = months === 12 ? room.priceYearly : room.priceMonthly * months;

      let bookingCode = '';
      for (let attempt = 0; attempt < 20; attempt++) {
        bookingCode = `TJK-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
        const existing = await tx.booking.findUnique({ where: { bookingCode } });
        if (!existing) break;
      }

      const booking = await tx.booking.create({
        data: {
          bookingCode,
          roomId,
          tenantName,
          tenantEmail: tenantEmail || '',
          tenantPhone,
          institution: institution || 'Umum',
          checkInDate: new Date(checkInDate),
          durationMonths: months,
          totalAmount,
          notes,
          status: 'PENDING',
        },
        include: { room: true },
      });

      await tx.room.update({
        where: { id: roomId },
        data: { status: 'BOOKED' },
      });
      await syncRoomToKostRoom(tx as any, room.roomNumber, { ...room, status: 'BOOKED' });

      return booking;
    });

    return new Response(
      JSON.stringify({
        success: true,
        booking: result,
      }),
      { status: 201 }
    );
  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: error.message || 'Terjadi kesalahan pada server.' }),
      { status: 400 }
    );
  }
};
