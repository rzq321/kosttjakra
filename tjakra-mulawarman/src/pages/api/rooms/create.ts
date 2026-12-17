import type { APIRoute } from 'astro';
import { prisma } from '../../../lib/prisma';
import { getAdminSession } from '../../../lib/auth';
import { syncRoomToKostRoom } from '../../../lib/roomSync';

const MAX_IMAGE_LENGTH = 2_500_000;
const MAX_IMAGES = 5;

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

export const POST: APIRoute = async ({ request, cookies }) => {
  const session = getAdminSession(cookies);
  if (!session) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  try {
    const body = await request.json();
    const priceMonthly = Number(body.priceMonthly);
    const facilities = Array.isArray(body.facilities)
      ? body.facilities.map((s: unknown) => String(s).trim()).filter(Boolean)
      : String(body.facilities || '')
          .split(',')
          .map((s: string) => s.trim())
          .filter(Boolean);

    if (!String(body.roomNumber || '').trim() || !String(body.type || '').trim()) {
      throw new Error('Nomor dan tipe kamar wajib diisi.');
    }
    if (!Number.isFinite(priceMonthly) || priceMonthly < 0) {
      throw new Error('Harga bulanan harus berupa angka yang valid.');
    }
    if (!Number.isFinite(Number(body.floor)) || Number(body.floor) < 1) {
      throw new Error('Lantai kamar harus berupa angka yang valid.');
    }
    if (!Number.isFinite(Number(body.sizeSqm)) || Number(body.sizeSqm) < 1) {
      throw new Error('Luas kamar harus berupa angka yang valid.');
    }
    if (body.priceYearly && (!Number.isFinite(Number(body.priceYearly)) || Number(body.priceYearly) < 0)) {
      throw new Error('Harga tahunan harus berupa angka yang valid.');
    }

    const sanitizedImages = sanitizeImages(body.images);
    const coverImage = sanitizeImageUrl(body.imageUrl) ?? sanitizedImages[0] ?? null;
    const galleryImages = sanitizedImages.length > 0 ? sanitizedImages : coverImage ? [coverImage] : [];

    const room = await prisma.$transaction(async (tx) => {
      const created = await tx.room.create({
        data: {
          roomNumber: String(body.roomNumber).trim(),
          floor: Number(body.floor),
          type: String(body.type).trim(),
          sizeSqm: Number(body.sizeSqm),
          priceMonthly,
          priceYearly: body.priceYearly ? Number(body.priceYearly) : priceMonthly * 11,
          description: body.description ? String(body.description) : null,
          location: String(body.location || '').trim() || null,
          imageUrl: coverImage,
          images: galleryImages,
          facilities,
          smartLockId: String(body.smartLockId || '').trim() || null,
          kwhMeterId: String(body.kwhMeterId || '').trim() || null,
          status: 'AVAILABLE',
        },
      });
      await syncRoomToKostRoom(tx as any, created.roomNumber, created);
      return created;
    });

    return new Response(JSON.stringify({ success: true, room }), { status: 201 });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), { status: 400 });
  }
};
