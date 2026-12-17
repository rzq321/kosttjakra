import type { APIRoute } from 'astro';
import { prisma } from '../../../../lib/prisma';
import { getAdminSession } from '../../../../lib/auth';

const CATEGORIES = ['PUTRA', 'PUTRI', 'CAMPUR'];

function toStringArray(value: unknown, splitPattern: RegExp): string[] {
  if (Array.isArray(value)) return value.map((s) => String(s).trim()).filter(Boolean);
  return String(value || '')
    .split(splitPattern)
    .map((s) => s.trim())
    .filter(Boolean);
}

// Edit konten properti yang tampil di halaman publik /sewa (nama, alamat, fasilitas, peraturan, jarak).
// Slug sengaja tidak berubah agar tautan yang sudah tersebar tidak rusak.
export const PATCH: APIRoute = async ({ request, cookies }) => {
  const session = getAdminSession(cookies);
  if (!session) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  try {
    const body = await request.json();
    const id = String(body.id || '');
    if (!id) {
      return new Response(JSON.stringify({ error: 'id properti wajib diisi' }), { status: 400 });
    }

    const existing = await prisma.kostProperty.findUnique({ where: { id } });
    if (!existing) {
      return new Response(JSON.stringify({ error: 'Properti tidak ditemukan' }), { status: 404 });
    }

    const data: Record<string, unknown> = {};

    if (body.name !== undefined) {
      const name = String(body.name).trim();
      if (!name) throw new Error('Nama properti tidak boleh kosong.');
      data.name = name;
    }
    if (body.kostCategory !== undefined) {
      if (!CATEGORIES.includes(String(body.kostCategory))) throw new Error('Kategori kos tidak valid (PUTRA/PUTRI/CAMPUR).');
      data.kostCategory = String(body.kostCategory);
    }
    if (body.description !== undefined) data.description = String(body.description).trim() || null;
    if (body.address !== undefined) data.address = String(body.address).trim() || null;
    if (body.district !== undefined) {
      const district = String(body.district).trim();
      if (!district) throw new Error('Kecamatan/lokasi properti tidak boleh kosong.');
      data.district = district;
    }
    if (body.distanceToCampusKm !== undefined) {
      if (body.distanceToCampusKm === '' || body.distanceToCampusKm === null) {
        data.distanceToCampusKm = null;
      } else {
        const distance = Number(body.distanceToCampusKm);
        if (!Number.isFinite(distance) || distance < 0) throw new Error('Jarak ke kampus harus berupa angka ≥ 0.');
        data.distanceToCampusKm = distance;
      }
    }
    if (body.ownerName !== undefined) data.ownerName = String(body.ownerName).trim() || null;
    if (body.ownerWhatsapp !== undefined) data.ownerWhatsapp = String(body.ownerWhatsapp).trim() || null;
    // Terima juga alias *Text dari form lama agar payload tidak diam-diam terbuang.
    const facilitiesValue = body.generalFacilities !== undefined ? body.generalFacilities : body.generalFacilitiesText;
    if (facilitiesValue !== undefined) data.generalFacilities = toStringArray(facilitiesValue, /[,\n]/);
    const rulesValue = body.rules !== undefined ? body.rules : body.rulesText;
    if (rulesValue !== undefined) data.rules = toStringArray(rulesValue, /\n/);

    if (Object.keys(data).length === 0) {
      return new Response(JSON.stringify({ error: 'Tidak ada perubahan yang dikirim' }), { status: 400 });
    }

    const property = await prisma.kostProperty.update({ where: { id }, data: data as any });

    return new Response(
      JSON.stringify({
        success: true,
        property: { ...property, distanceToCampusKm: property.distanceToCampusKm != null ? Number(property.distanceToCampusKm) : null },
      }),
      { status: 200 }
    );
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message || 'Gagal memperbarui properti' }), { status: 400 });
  }
};
