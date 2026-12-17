import type { APIRoute } from 'astro';
import { prisma } from '../../../lib/prisma';
import { getAdminSession } from '../../../lib/auth';
import { syncRoomToKostRoom } from '../../../lib/roomSync';

const MAX_IMAGE_LENGTH = 2_500_000;
const MAX_IMAGES = 5;
const ROOM_STATUSES = ['AVAILABLE', 'BOOKED', 'OCCUPIED', 'MAINTENANCE'];

function sanitizeImageUrl(value: unknown): string | null {
  if (value === null || value === undefined || value === '') return null;
  const s = String(value);
  if (s.startsWith('data:image/')) {
    if (s.length > MAX_IMAGE_LENGTH) throw new Error('Ukuran gambar terlalu besar (maksimal ±1,8 MB setelah kompresi).');
    return s;
  }
  if (/^https?:\/\//i.test(s)) return s;
  throw new Error('URL gambar tidak valid. Gunakan file gambar atau URL http/https.');
}

function sanitizeImages(value: unknown): string[] {
  if (value === undefined || value === null || value === '') return [];
  if (!Array.isArray(value)) throw new Error('Galeri foto harus berupa daftar gambar.');
  if (value.length > MAX_IMAGES) throw new Error('Maksimal 5 foto per kamar.');
  return value
    .map((item) => sanitizeImageUrl(item))
    .filter((v): v is string => Boolean(v));
}

export const PATCH: APIRoute = async ({ request, cookies }) => {
  const session = getAdminSession(cookies);
  if (!session) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  try {
    const body = await request.json();
    const roomId = String(body.roomId || '');
    if (!roomId) {
      return new Response(JSON.stringify({ error: 'roomId wajib diisi' }), { status: 400 });
    }

    const existing = await prisma.room.findUnique({ where: { id: roomId } });
    if (!existing) {
      return new Response(JSON.stringify({ error: 'Kamar tidak ditemukan' }), { status: 404 });
    }

    if (body.roomNumber !== undefined && !String(body.roomNumber).trim()) {
      throw new Error('Nomor kamar tidak boleh kosong.');
    }
    if (body.type !== undefined && !String(body.type).trim()) {
      throw new Error('Tipe kamar tidak boleh kosong.');
    }
    if (body.floor !== undefined && (!Number.isFinite(Number(body.floor)) || Number(body.floor) < 1)) {
      throw new Error('Lantai kamar harus berupa angka yang valid.');
    }
    if (body.sizeSqm !== undefined && (!Number.isFinite(Number(body.sizeSqm)) || Number(body.sizeSqm) < 1)) {
      throw new Error('Luas kamar harus berupa angka yang valid.');
    }
    if (body.priceMonthly !== undefined && (!Number.isFinite(Number(body.priceMonthly)) || Number(body.priceMonthly) < 0)) {
      throw new Error('Harga bulanan harus berupa angka yang valid.');
    }
    if (
      body.priceYearly !== undefined &&
      body.priceYearly !== '' &&
      body.priceYearly !== null &&
      (!Number.isFinite(Number(body.priceYearly)) || Number(body.priceYearly) < 0)
    ) {
      throw new Error('Harga tahunan harus berupa angka yang valid.');
    }

    const data: Record<string, unknown> = {};

    if (body.roomNumber !== undefined) data.roomNumber = String(body.roomNumber).trim();
    if (body.floor !== undefined) data.floor = Number(body.floor);
    if (body.type !== undefined) data.type = String(body.type).trim();
    if (body.sizeSqm !== undefined) data.sizeSqm = Number(body.sizeSqm);
    if (body.description !== undefined) data.description = body.description ? String(body.description) : null;
    if (body.location !== undefined) data.location = String(body.location || '').trim() || null;
    if (body.facilities !== undefined) {
      data.facilities = Array.isArray(body.facilities)
        ? body.facilities.map((s: unknown) => String(s).trim()).filter(Boolean)
        : String(body.facilities)
            .split(',')
            .map((s: string) => s.trim())
            .filter(Boolean);
    }
    if (body.status !== undefined) {
      if (!ROOM_STATUSES.includes(String(body.status))) {
        return new Response(JSON.stringify({ error: 'Status kamar tidak valid' }), { status: 400 });
      }
      data.status = String(body.status);
    }
    if (body.priceMonthly !== undefined) {
      data.priceMonthly = Number(body.priceMonthly);
      data.priceYearly =
        body.priceYearly !== undefined && body.priceYearly !== '' && body.priceYearly !== null
          ? Number(body.priceYearly)
          : Number(body.priceMonthly) * 11;
    } else if (body.priceYearly !== undefined && body.priceYearly !== '' && body.priceYearly !== null) {
      data.priceYearly = Number(body.priceYearly);
    }
    if (body.smartLockId !== undefined) data.smartLockId = String(body.smartLockId || '').trim() || null;
    if (body.kwhMeterId !== undefined) data.kwhMeterId = String(body.kwhMeterId || '').trim() || null;

    let sanitizedImages: string[] | null = null;
    if (body.images !== undefined) {
      sanitizedImages = sanitizeImages(body.images);
      data.images = sanitizedImages;
      data.imageUrl = sanitizedImages[0] ?? null;
    }
    if (body.imageUrl !== undefined) {
      const cover = sanitizeImageUrl(body.imageUrl);
      data.imageUrl = cover;
      if (sanitizedImages === null) data.images = cover ? [cover] : [];
    }

    const room = await prisma.$transaction(async (tx) => {
      const updated = await tx.room.update({ where: { id: roomId }, data: data as any });
      await syncRoomToKostRoom(tx as any, existing.roomNumber, updated);
      return updated;
    });
    return new Response(JSON.stringify({ success: true, room }), { status: 200 });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), { status: 400 });
  }
};
