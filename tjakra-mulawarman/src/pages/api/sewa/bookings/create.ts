import type { APIRoute } from 'astro';
import { prisma } from '../../../../lib/prisma';
import { adminWaLink } from '../../../../lib/whatsapp';
import { syncKostRoomStatusToRoom } from '../../../../lib/roomSync';

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { roomId, tenantName, tenantWhatsapp, tenantOccupation, institutionOrCompany, checkInDate, durationMonths, notes } = body;

    if (!roomId || !tenantName || !tenantWhatsapp || !checkInDate || !durationMonths) {
      return new Response(
        JSON.stringify({ error: 'Data wajib (Kamar, Nama, WhatsApp, Tanggal Masuk, Durasi) harus diisi.' }),
        { status: 400 }
      );
    }

    const months = Number(durationMonths);
    if (!Number.isInteger(months) || months < 1 || months > 36) {
      return new Response(JSON.stringify({ error: 'Durasi sewa tidak valid.' }), { status: 400 });
    }

    const occupation = String(tenantOccupation || 'mahasiswa').toUpperCase() === 'KARYAWAN' ? 'KARYAWAN' : 'MAHASISWA';

    const result = await prisma.$transaction(async (tx) => {
      const room = await tx.kostRoom.findUnique({
        where: { id: String(roomId) },
        include: { property: true },
      });

      if (!room) throw new Error('Unit kamar tidak ditemukan.');
      if (room.availabilityStatus !== 'AVAILABLE') {
        throw new Error('Maaf, unit kamar ini baru saja dipesan atau sedang tidak tersedia.');
      }

      const totalAmount = months === 12 && room.priceYearly ? room.priceYearly : room.priceMonthly * months;

      let bookingCode = '';
      for (let attempt = 0; attempt < 5; attempt++) {
        bookingCode = `TJK-SEWA-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
        const existing = await tx.roomBooking.findUnique({ where: { bookingCode } });
        if (!existing) break;
      }

      const booking = await tx.roomBooking.create({
        data: {
          bookingCode,
          roomId: room.id,
          tenantName: String(tenantName),
          tenantWhatsapp: String(tenantWhatsapp),
          tenantOccupation: occupation as 'MAHASISWA' | 'KARYAWAN',
          institutionOrCompany: institutionOrCompany ? String(institutionOrCompany) : null,
          checkInDate: new Date(checkInDate),
          durationMonths: months,
          totalAmount: Math.round(totalAmount),
          bookingStatus: 'PENDING',
          notes: notes ? String(notes) : null,
        },
      });

      await tx.kostRoom.update({
        where: { id: room.id },
        data: { availabilityStatus: 'BOOKED' },
      });
      await syncKostRoomStatusToRoom(tx as any, room.property, room.roomNameOrNumber, 'BOOKED');

      return { booking, roomName: room.roomNameOrNumber, propertyName: room.property.name, totalAmount };
    });

    const message =
      `Halo Admin The Tjakra,\n\nSaya mengajukan sewa kamar:\n` +
      `- Kode Booking: ${result.booking.bookingCode}\n` +
      `- Properti: ${result.propertyName}\n` +
      `- Kamar: ${result.roomName}\n` +
      `- Nama: ${String(tenantName)}\n` +
      `- Durasi: ${months} bulan\n` +
      `- Estimasi Total: Rp ${result.totalAmount.toLocaleString('id-ID')}\n\n` +
      `Mohon dibantu proses verifikasinya. Terima kasih.`;

    return new Response(
      JSON.stringify({
        success: true,
        booking: {
          bookingCode: result.booking.bookingCode,
          totalAmount: result.totalAmount,
          bookingStatus: result.booking.bookingStatus,
        },
        whatsappUrl: adminWaLink(message),
      }),
      { status: 201 }
    );
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message || 'Terjadi kesalahan pada server.' }), { status: 400 });
  }
};
