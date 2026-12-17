import type { APIRoute } from 'astro';
import { prisma } from '../../../../lib/prisma';
import { getAdminSession } from '../../../../lib/auth';
import { slugify } from '../../../../lib/format';

function toFacilities(value: unknown): string[] {
  if (Array.isArray(value)) return value.map((s) => String(s).trim()).filter(Boolean);
  return String(value || '')
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseMoney(value: unknown): number {
  const n = Number(String(value ?? '').replace(/[^\d]/g, ''));
  return Number.isFinite(n) ? n : NaN;
}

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
  if (value.length > MAX_IMAGES) throw new Error('Maksimal 5 foto per paket.');
  return value
    .map((item) => sanitizeImageUrl(item))
    .filter((v): v is string => Boolean(v));
}

// Paket cluster baru — langsung tampil di kalkulator ROI & formulir brosur halaman /investasi.
export const POST: APIRoute = async ({ request, cookies }) => {
  const session = getAdminSession(cookies);
  if (!session) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  try {
    const body = await request.json();
    const title = String(body.title || '').trim();
    const totalRooms = Number(body.totalRooms);
    const basePrice = parseMoney(body.basePrice);
    const discountAmount = body.discountAmount === undefined || body.discountAmount === '' ? 0 : parseMoney(body.discountAmount);
    const dpPercentage = body.dpPercentage === undefined || body.dpPercentage === '' ? 20 : Number(body.dpPercentage);

    if (!title) throw new Error('Judul paket wajib diisi.');
    if (!Number.isInteger(totalRooms) || totalRooms < 1) throw new Error('Jumlah kamar harus bilangan bulat ≥ 1.');
    if (!Number.isFinite(basePrice) || basePrice <= 0) throw new Error('Harga awal harus berupa angka > 0.');
    if (!Number.isFinite(discountAmount) || discountAmount < 0 || discountAmount >= basePrice) {
      throw new Error('Diskon harus ≥ 0 dan lebih kecil dari harga awal.');
    }
    if (!Number.isFinite(dpPercentage) || dpPercentage < 0 || dpPercentage > 100) {
      throw new Error('Persentase DP harus antara 0–100.');
    }

    let slug = slugify(title);
    let suffix = 2;
    while (await prisma.clusterPackage.findUnique({ where: { slug } })) {
      slug = `${slugify(title)}-${suffix++}`;
    }

    const pkg = await prisma.clusterPackage.create({
      data: {
        title,
        slug,
        totalRooms,
        basePrice: BigInt(Math.round(basePrice)),
        discountAmount: BigInt(Math.round(discountAmount)),
        finalPrice: BigInt(Math.round(basePrice - discountAmount)),
        dpPercentage,
        promoBadge: String(body.promoBadge || '').trim() || null,
        description: String(body.description || '').trim() || null,
        location: String(body.location || '').trim() || null,
        facilities: toFacilities(body.facilities),
        images: sanitizeImages(body.images),
        isActive: body.isActive === undefined ? true : Boolean(body.isActive),
      },
    });

    return new Response(
      JSON.stringify({ success: true, pkg: { ...pkg, basePrice: Number(pkg.basePrice), discountAmount: Number(pkg.discountAmount), finalPrice: Number(pkg.finalPrice) } }),
      { status: 201 }
    );
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message || 'Gagal membuat paket cluster' }), { status: 400 });
  }
};
