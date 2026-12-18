import { PrismaClient, BookingStatus, Role, SourceType } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { reconcileInternalRooms } from '../src/lib/roomSync';
import {
  SEED_ROOMS,
  SEED_PACKAGES,
  SEED_CLUSTER_UNITS,
  SEED_PROMOS,
  SEED_ARTICLES,
  SEED_PARTNER_PROPERTIES,
} from '../src/lib/demoBootstrap';
import { ADMIN_WHATSAPP } from '../src/lib/whatsapp';

const prisma = new PrismaClient();

async function main() {
  console.log('Memulai seeding database Tjakra Mulawarman...');

  const adminSeedPassword = process.env.ADMIN_SEED_PASSWORD;
  if (!adminSeedPassword) {
    throw new Error('ADMIN_SEED_PASSWORD wajib diatur di .env untuk menjalankan seed (password admin awal).');
  }

  const hashedPassword = await bcrypt.hash(adminSeedPassword, 10);
  await prisma.user.upsert({
    where: { email: 'admin@tjakramulawarman.id' },
    update: {},
    create: {
      email: 'admin@tjakramulawarman.id',
      name: 'Kepala Pengelola Tjakra',
      password: hashedPassword,
      role: Role.SUPERADMIN,
    },
  });

  for (const room of SEED_ROOMS) {
    await prisma.room.upsert({
      where: { roomNumber: room.roomNumber },
      update: {},
      create: {
        roomNumber: room.roomNumber,
        floor: room.floor,
        type: room.type,
        sizeSqm: room.sizeSqm,
        priceMonthly: room.priceMonthly,
        priceYearly: room.priceYearly,
        description: room.description,
        location: room.location,
        imageUrl: room.images[0] ?? null,
        images: room.images,
        facilities: room.facilities,
        status: room.status,
        smartLockId: room.smartLockId,
        kwhMeterId: room.kwhMeterId,
      },
    });
  }

  const targetRoom = await prisma.room.findUnique({ where: { roomNumber: 'A-102' } });
  if (targetRoom) {
    await prisma.booking.upsert({
      where: { bookingCode: 'TJK-2026-1001' },
      update: {},
      create: {
        bookingCode: 'TJK-2026-1001',
        roomId: targetRoom.id,
        tenantName: 'Naufal Pratama',
        tenantEmail: 'naufal.pratama@students.undip.ac.id',
        tenantPhone: '081234567890',
        institution: 'Mahasiswa Magister Teknik Sipil UNDIP',
        checkInDate: new Date('2026-09-01'),
        durationMonths: 12,
        totalAmount: 24200000,
        status: BookingStatus.CHECKED_IN,
      },
    });
  }

  for (const pkg of SEED_PACKAGES) {
    await prisma.clusterPackage.upsert({
      where: { slug: pkg.slug },
      update: {
        title: pkg.title,
        totalRooms: pkg.totalRooms,
        basePrice: pkg.basePrice,
        discountAmount: pkg.discountAmount,
        finalPrice: pkg.finalPrice,
        description: pkg.description,
      },
      create: pkg,
    });
  }

  const internalData = {
    ownerName: 'Manajemen The Tjakra',
    ownerWhatsapp: ADMIN_WHATSAPP,
    name: 'The Tjakra Mulawarman',
    slug: 'the-tjakra-mulawarman',
    sourceType: SourceType.INTERNAL_TJAKRA,
    kostCategory: 'CAMPUR' as const,
    description:
      'Kos eksklusif 3 lantai smart living di Jl. Mulawarman Raya, Ring 1 UNDIP Tembalang dengan fasilitas lengkap untuk mahasiswa dan profesional.',
    address: 'Jl. Mulawarman Raya, Tembalang, Banyumanik, Kota Semarang',
    district: 'Tembalang',
    distanceToCampusKm: 0.8,
    generalFacilities: ['WiFi 6', 'Parkir & EV Charging', 'Laundry', 'Dapur Bersama', 'Lounge', 'CCTV Area Umum', 'Smart Lock'],
    rules: ['Jam malam fleksibel dengan smart lock', 'Bukan untuk pasangan tanpa surat nikah', 'Dilarang merokok di area umum'],
    isVerified: true,
    isPublished: true,
    approvalStatus: 'APPROVED' as const,
  };

  const existingInternal =
    (await prisma.kostProperty.findUnique({ where: { slug: 'the-tjakra-mulawarman' } })) ??
    (await prisma.kostProperty.findUnique({ where: { slug: 'the-tjakra-kost-residence' } }));

  const internalProperty = existingInternal
    ? await prisma.kostProperty.update({ where: { id: existingInternal.id }, data: internalData })
    : await prisma.kostProperty.create({ data: internalData });

  for (const r of SEED_ROOMS) {
    await prisma.kostRoom.upsert({
      where: {
        propertyId_roomNameOrNumber: {
          propertyId: internalProperty.id,
          roomNameOrNumber: r.roomNumber,
        },
      },
      update: {},
      create: {
        propertyId: internalProperty.id,
        roomNameOrNumber: r.roomNumber,
        priceMonthly: r.priceMonthly,
        priceYearly: r.priceYearly,
        roomSize: `${r.sizeSqm} m²`,
        roomType: r.type,
        floor: r.floor,
        description: r.description,
        location: r.location,
        roomFacilities: r.facilities,
        availabilityStatus: r.status,
        images: r.images,
      },
    });
  }

  await reconcileInternalRooms(prisma);

  for (const mp of SEED_PARTNER_PROPERTIES) {
    const prop = await prisma.kostProperty.upsert({
      where: { slug: mp.slug },
      update: {},
      create: {
        ownerName: mp.ownerName,
        ownerWhatsapp: mp.ownerWhatsapp,
        name: mp.name,
        slug: mp.slug,
        sourceType: mp.sourceType,
        kostCategory: mp.kostCategory,
        description: mp.description,
        address: mp.address,
        district: mp.district,
        distanceToCampusKm: mp.distanceToCampusKm,
        generalFacilities: mp.generalFacilities,
        rules: mp.rules,
        isVerified: mp.isVerified,
        isPublished: mp.isPublished,
        approvalStatus: 'APPROVED',
      },
    });
    for (const mr of mp.rooms) {
      await prisma.kostRoom.upsert({
        where: {
          propertyId_roomNameOrNumber: {
            propertyId: prop.id,
            roomNameOrNumber: mr.roomNameOrNumber,
          },
        },
        update: {},
        create: {
          propertyId: prop.id,
          roomNameOrNumber: mr.roomNameOrNumber,
          priceMonthly: mr.priceMonthly,
          priceYearly: mr.priceYearly,
          roomSize: mr.roomSize,
          roomType: mr.roomType,
          floor: mr.floor,
          description: mr.description,
          roomFacilities: mr.roomFacilities,
          availabilityStatus: mr.availabilityStatus,
          images: mr.images,
        },
      });
    }
  }

  for (const unit of SEED_CLUSTER_UNITS) {
    await prisma.clusterUnit.upsert({
      where: {
        clusterSlug_unitCode: {
          clusterSlug: unit.clusterSlug,
          unitCode: unit.unitCode,
        },
      },
      update: {},
      create: unit,
    });
  }

  for (const pr of SEED_PROMOS) {
    const existing = await prisma.monthlyPromo.findFirst({ where: { title: pr.title } });
    if (!existing) {
      await prisma.monthlyPromo.create({
        data: {
          title: pr.title,
          subtitle: pr.subtitle,
          badgeText: pr.badgeText,
          imageUrl: pr.imageUrl,
          clusterSlug: pr.clusterSlug,
          ctaLabel: pr.ctaLabel,
          ctaUrl: pr.ctaUrl,
          startDate: pr.startDate,
          endDate: pr.endDate,
          isActive: pr.isActive,
        },
      });
    }
  }

  for (const art of SEED_ARTICLES) {
    await prisma.article.upsert({
      where: { slug: art.slug },
      update: {},
      create: art,
    });
  }

  console.log('Seeding selesai! Admin: admin@tjakramulawarman.id');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
