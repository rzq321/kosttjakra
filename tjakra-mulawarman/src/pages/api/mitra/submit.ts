import type { APIRoute } from 'astro';
import { prisma } from '../../../lib/prisma';
import { slugify } from '../../../lib/format';

const VALID_CATEGORIES = ['PUTRA', 'PUTRI', 'CAMPUR'];

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const name = String(body.name || '').trim();
    const ownerName = String(body.ownerName || '').trim();
    const ownerWhatsapp = String(body.ownerWhatsapp || '').trim();
    const address = String(body.address || '').trim();
    const district = String(body.district || 'Tembalang').trim() || 'Tembalang';
    const kostCategory = VALID_CATEGORIES.includes(String(body.kostCategory).toUpperCase())
      ? String(body.kostCategory).toUpperCase()
      : 'CAMPUR';
    const priceMonthly = Number(body.priceMonthly);
    const availableRooms = Math.min(Math.max(1, Number(body.availableRooms) || 1), 20);
    const distanceRaw = body.distanceToCampusKm !== undefined && body.distanceToCampusKm !== '' ? Number(body.distanceToCampusKm) : null;
    const description = String(body.description || '').trim() || null;

    if (!name || !ownerName || !ownerWhatsapp || !address) {
      return new Response(
        JSON.stringify({ error: 'Nama properti, nama pemilik, nomor WhatsApp, dan alamat wajib diisi.' }),
        { status: 400 }
      );
    }
    if (!Number.isFinite(priceMonthly) || priceMonthly < 100000) {
      return new Response(JSON.stringify({ error: 'Harga sewa bulanan minimal Rp100.000.' }), { status: 400 });
    }

    const generalFacilities = String(body.generalFacilities || '')
      .split(/[,\n]/)
      .map((s) => s.trim())
      .filter(Boolean);

    let slug = slugify(name);
    let suffix = 2;
    while (await prisma.kostProperty.findUnique({ where: { slug } })) {
      slug = `${slugify(name)}-${suffix++}`;
    }

    const created = await prisma.$transaction(async (tx) => {
      const property = await tx.kostProperty.create({
        data: {
          name,
          slug,
          ownerName,
          ownerWhatsapp,
          sourceType: 'PARTNER_MITRA',
          kostCategory: kostCategory as 'PUTRA' | 'PUTRI' | 'CAMPUR',
          description,
          address,
          district,
          distanceToCampusKm: distanceRaw != null && Number.isFinite(distanceRaw) && distanceRaw >= 0 ? distanceRaw : null,
          generalFacilities,
          isVerified: false,
          isPublished: false,
          approvalStatus: 'PENDING',
        },
      });

      const roomCreates = Array.from({ length: availableRooms }, (_, i) => ({
        propertyId: property.id,
        roomNameOrNumber: `Unit-${String(i + 1).padStart(2, '0')}`,
        priceMonthly: Math.round(priceMonthly),
        priceYearly: Math.round(priceMonthly * 11),
        roomType: 'Standard Mitra',
        roomFacilities: generalFacilities,
        availabilityStatus: 'AVAILABLE' as const,
      }));

      await tx.kostRoom.createMany({ data: roomCreates });
      return property;
    });

    return new Response(
      JSON.stringify({
        success: true,
        propertyId: created.id,
        status: 'PENDING',
      }),
      { status: 201 }
    );
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message || 'Gagal mengirim listing mitra.' }), { status: 400 });
  }
};
