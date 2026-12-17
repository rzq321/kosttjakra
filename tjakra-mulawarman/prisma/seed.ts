import { PrismaClient, RoomStatus, BookingStatus, Role, SourceType, KostCategory } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { reconcileInternalRooms } from '../src/lib/roomSync';

const prisma = new PrismaClient();

type SeedRoomInput = {
  roomNumber: string;
  floor: number;
  type: string;
  sizeSqm: number;
  priceMonthly: number;
  priceYearly: number;
  description: string;
  facilities: string[];
  status: RoomStatus;
  smartLockId: string;
  kwhMeterId: string;
  imageUrl?: string;
  images?: string[];
};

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

  const roomsData: SeedRoomInput[] = [
    {
      roomNumber: 'A-101',
      floor: 1,
      type: 'Executive Suite',
      sizeSqm: 20,
      priceMonthly: 2200000,
      priceYearly: 24200000,
      description: 'Kamar lantai dasar dengan akses taman dalam dan pencahayaan alami maksimal.',
      facilities: ['AC Inverter 1 PK', 'Smart Door Lock', 'Water Heater', 'WiFi 6 Dedicated', 'Smart TV 32"', 'Kamar Mandi Dalam'],
      status: RoomStatus.AVAILABLE,
      smartLockId: 'TJK-BLE-A101',
      kwhMeterId: 'KWH-A101',
    },
    {
      roomNumber: 'A-102',
      floor: 1,
      type: 'Executive Suite',
      sizeSqm: 20,
      priceMonthly: 2200000,
      priceYearly: 24200000,
      description: 'Kamar lantai dasar strategis dekat lounge bersama dan area parkir motor beratap.',
      facilities: ['AC Inverter 1 PK', 'Smart Door Lock', 'Water Heater', 'WiFi 6 Dedicated', 'Smart TV 32"', 'Kamar Mandi Dalam'],
      status: RoomStatus.OCCUPIED,
      smartLockId: 'TJK-BLE-A102',
      kwhMeterId: 'KWH-A102',
    },
    {
      roomNumber: 'A-103',
      floor: 1,
      type: 'Deluxe Compact',
      sizeSqm: 16,
      priceMonthly: 1850000,
      priceYearly: 20350000,
      description: 'Desain efisien untuk mahasiswa yang membutuhkan ketenangan belajar.',
      facilities: ['AC 3/4 PK', 'Smart Door Lock', 'Water Heater', 'WiFi 6', 'Meja Kerja Ergonomis', 'Kamar Mandi Dalam'],
      status: RoomStatus.AVAILABLE,
      smartLockId: 'TJK-BLE-A103',
      kwhMeterId: 'KWH-A103',
    },
    {
      roomNumber: 'B-201',
      floor: 2,
      type: 'Mezzanine Studio',
      sizeSqm: 26,
      priceMonthly: 2750000,
      priceYearly: 30250000,
      description: 'Konsep dua tingkat memisahkan ruang kerja di bawah dan area istirahat di atas.',
      facilities: ['Mezzanine Bed', 'AC 1 PK', 'Smart Lock', 'Balkon Pribadi', 'Kulkas Mini', 'WiFi 6 Dedicated'],
      status: RoomStatus.AVAILABLE,
      smartLockId: 'TJK-BLE-B201',
      kwhMeterId: 'KWH-B201',
    },
    {
      roomNumber: 'B-202',
      floor: 2,
      type: 'Mezzanine Studio',
      sizeSqm: 26,
      priceMonthly: 2750000,
      priceYearly: 30250000,
      description: 'Unit sudut lantai 2 dengan pemandangan perbukitan Tembalang.',
      facilities: ['Mezzanine Bed', 'AC 1 PK', 'Smart Lock', 'Balkon Pribadi', 'Kulkas Mini', 'WiFi 6 Dedicated'],
      status: RoomStatus.AVAILABLE,
      smartLockId: 'TJK-BLE-B202',
      kwhMeterId: 'KWH-B202',
    },
    {
      roomNumber: 'B-203',
      floor: 2,
      type: 'Executive Suite',
      sizeSqm: 21,
      priceMonthly: 2300000,
      priceYearly: 25300000,
      description: 'Unit lantai 2 dengan sirkulasi udara silang dan jendela lebar.',
      facilities: ['AC Inverter 1 PK', 'Smart Door Lock', 'Water Heater', 'WiFi 6 Dedicated', 'Smart TV 32"'],
      status: RoomStatus.MAINTENANCE,
      smartLockId: 'TJK-BLE-B203',
      kwhMeterId: 'KWH-B203',
    },
  ];

  for (const room of roomsData) {
    await prisma.room.upsert({
      where: { roomNumber: room.roomNumber },
      update: {},
      create: room,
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

  // === Paket Cluster Investasi (halaman /) ===
  const clusterFacilities = [
    'Full Furnish',
    'Free AC Tiap Kamar',
    'Free Water Heater',
    'CCTV 24 Jam',
    'Smart Door Lock System',
    'Free WiFi 1 Tahun',
    'Pengelolaan Manajemen Kos Profesional',
    'Jaminan Legalitas SHM/AJB',
  ];

  await prisma.clusterPackage.upsert({
    where: { slug: 'tipe-12-kamar' },
    update: {
      title: 'The Tjakra Kost Residence — Tipe 12 Kamar',
      description: 'Cluster investasi kos The Tjakra Kost Residence: 12 kamar siap huni dan langsung beroperasi di kawasan UNDIP Tembalang.',
    },
    create: {
      title: 'The Tjakra Kost Residence — Tipe 12 Kamar',
      slug: 'tipe-12-kamar',
      totalRooms: 12,
      basePrice: BigInt(2800000000),
      discountAmount: BigInt(400000000),
      finalPrice: BigInt(2400000000),
      dpPercentage: 20,
      promoBadge: 'Promo Merdeka — Hemat Rp400 Juta',
      description: 'Cluster investasi kos The Tjakra Kost Residence: 12 kamar siap huni dan langsung beroperasi di kawasan UNDIP Tembalang.',
      facilities: clusterFacilities,
      isActive: true,
    },
  });

  await prisma.clusterPackage.upsert({
    where: { slug: 'tipe-20-kamar' },
    update: {
      title: 'The Tjakra Kost Residence — Tipe 20 Kamar',
      description: 'Cluster investasi kos The Tjakra Kost Residence: 20 kamar dengan skala ekonomi terbaik untuk passive income maksimal.',
    },
    create: {
      title: 'The Tjakra Kost Residence — Tipe 20 Kamar',
      slug: 'tipe-20-kamar',
      totalRooms: 20,
      basePrice: BigInt(3900000000),
      discountAmount: BigInt(400000000),
      finalPrice: BigInt(3500000000),
      dpPercentage: 20,
      promoBadge: 'Promo Merdeka — Hemat Rp400 Juta',
      description: 'Cluster investasi kos The Tjakra Kost Residence: 20 kamar dengan skala ekonomi terbaik untuk passive income maksimal.',
      facilities: clusterFacilities,
      isActive: true,
    },
  });

  // === Properti internal The Tjakra Mulawarman (rental /sewa) ===
  // Nama lama "The Tjakra Kost Residence" adalah brand cluster investasi (halaman /investasi),
  // sedangkan properti rental internal adalah The Tjakra Mulawarman.
  const internalData = {
    ownerName: 'Manajemen The Tjakra',
    ownerWhatsapp: '6281228009900',
    name: 'The Tjakra Mulawarman',
    slug: 'the-tjakra-mulawarman',
    sourceType: SourceType.INTERNAL_TJAKRA,
    kostCategory: KostCategory.CAMPUR,
    description: 'Kos eksklusif smart living di Jl. Mulawarman Raya dengan fasilitas lengkap untuk mahasiswa dan profesional.',
    address: 'Jl. Mulawarman Raya, Tembalang, Banyumanik, Kota Semarang',
    district: 'Tembalang',
    distanceToCampusKm: 0.8,
    generalFacilities: ['WiFi 6', 'Parkir Motor & Mobil', 'Laundry', 'Dapur Bersama', 'Lounge', 'CCTV Area Umum', 'Generator'],
    rules: ['Jam malam fleksibel dengan smart lock', 'Bukan untuk pasangan tanpa surat nikah', 'Dilarang merokok di area umum'],
    isVerified: true,
    isPublished: true,
  };

  const existingInternal =
    (await prisma.kostProperty.findUnique({ where: { slug: 'the-tjakra-mulawarman' } })) ??
    (await prisma.kostProperty.findUnique({ where: { slug: 'the-tjakra-kost-residence' } }));

  const internalProperty = existingInternal
    ? await prisma.kostProperty.update({ where: { id: existingInternal.id }, data: internalData })
    : await prisma.kostProperty.create({ data: internalData });

  const roomImages = (r: SeedRoomInput): string[] => {
    if (r.images && r.images.length > 0) return r.images;
    if (r.imageUrl) return [r.imageUrl];
    return [];
  };

  for (const r of roomsData) {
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
        roomFacilities: r.facilities,
        availabilityStatus: r.status,
        images: roomImages(r),
      },
    });
  }

  // Sinkronkan KostRoom internal dengan Room (sumber kebenaran panel Kamar)
  await reconcileInternalRooms(prisma);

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
