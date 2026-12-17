import type { APIRoute } from 'astro';
import { prisma } from '../../../../lib/prisma';
import { getAdminSession } from '../../../../lib/auth';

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

// Edit paket cluster — perubahan harga/DP/status langsung berlaku di /investasi (ROI & formulir brosur).
// Slug tidak diubah agar referensi lead lama tetap utuh.
export const PATCH: APIRoute = async ({ request, cookies }) => {
  const session = getAdminSession(cookies);
  if (!session) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  try {
    const body = await request.json();
    const id = String(body.id || '');
    if (!id) {
      return new Response(JSON.stringify({ error: 'id paket wajib diisi' }), { status: 400 });
    }

    const existing = await prisma.clusterPackage.findUnique({ where: { id } });
    if (!existing) {
      return new Response(JSON.stringify({ error: 'Paket cluster tidak ditemukan' }), { status: 404 });
    }

    const data: Record<string, unknown> = {};

    if (body.title !== undefined) {
      const title = String(body.title).trim();
      if (!title) throw new Error('Judul paket tidak boleh kosong.');
      data.title = title;
    }
    if (body.totalRooms !== undefined) {
      const totalRooms = Number(body.totalRooms);
      if (!Number.isInteger(totalRooms) || totalRooms < 1) throw new Error('Jumlah kamar harus bilangan bulat ≥ 1.');
      data.totalRooms = totalRooms;
    }

    let basePrice = Number(existing.basePrice);
    let discountAmount = Number(existing.discountAmount);
    if (body.basePrice !== undefined) {
      basePrice = parseMoney(body.basePrice);
      if (!Number.isFinite(basePrice) || basePrice <= 0) throw new Error('Harga awal harus berupa angka > 0.');
      data.basePrice = BigInt(Math.round(basePrice));
    }
    if (body.discountAmount !== undefined) {
      discountAmount = body.discountAmount === '' ? 0 : parseMoney(body.discountAmount);
      if (!Number.isFinite(discountAmount) || discountAmount < 0) throw new Error('Diskon harus berupa angka ≥ 0.');
      data.discountAmount = BigInt(Math.round(discountAmount));
    }
    if (body.basePrice !== undefined || body.discountAmount !== undefined) {
      if (discountAmount >= basePrice) throw new Error('Diskon harus lebih kecil dari harga awal.');
      data.finalPrice = BigInt(Math.round(basePrice - discountAmount));
    }

    if (body.dpPercentage !== undefined) {
      const dpPercentage = Number(body.dpPercentage);
      if (!Number.isFinite(dpPercentage) || dpPercentage < 0 || dpPercentage > 100) throw new Error('Persentase DP harus antara 0–100.');
      data.dpPercentage = dpPercentage;
    }
    if (body.promoBadge !== undefined) data.promoBadge = String(body.promoBadge).trim() || null;
    if (body.description !== undefined) data.description = String(body.description).trim() || null;
    if (body.location !== undefined) data.location = String(body.location).trim() || null;
    if (body.images !== undefined) data.images = sanitizeImages(body.images);
    if (body.facilities !== undefined) data.facilities = toFacilities(body.facilities);
    if (body.isActive !== undefined) data.isActive = Boolean(body.isActive);

    if (Object.keys(data).length === 0) {
      return new Response(JSON.stringify({ error: 'Tidak ada perubahan yang dikirim' }), { status: 400 });
    }

    const pkg = await prisma.clusterPackage.update({ where: { id }, data: data as any });

    return new Response(
      JSON.stringify({ success: true, pkg: { ...pkg, basePrice: Number(pkg.basePrice), discountAmount: Number(pkg.discountAmount), finalPrice: Number(pkg.finalPrice) } }),
      { status: 200 }
    );
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message || 'Gagal memperbarui paket cluster' }), { status: 400 });
  }
};
