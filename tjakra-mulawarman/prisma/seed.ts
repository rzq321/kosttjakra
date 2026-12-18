import { PrismaClient, RoomStatus, BookingStatus, Role, SourceType, KostCategory, ClusterUnitStatus } from '@prisma/client';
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

  // === Siteplan Unit Cluster (Blok/Kavling Interaktif) ===
  const clusterUnits = [
    // The Tjakra Mulawarman
    { clusterSlug: 'mulawarman', unitCode: 'A1', block: 'A', typeName: 'Kost 12 Kamar', totalRooms: 12, landArea: 140, buildingArea: 220, price: BigInt(2400000000), status: ClusterUnitStatus.SOLD, gridRow: 1, gridCol: 1, notes: 'Hadap Jl. Mulawarman Raya' },
    { clusterSlug: 'mulawarman', unitCode: 'A2', block: 'A', typeName: 'Kost 12 Kamar', totalRooms: 12, landArea: 140, buildingArea: 220, price: BigInt(2400000000), status: ClusterUnitStatus.BOOKED, gridRow: 1, gridCol: 2, notes: 'Unit strategis dekat gate' },
    { clusterSlug: 'mulawarman', unitCode: 'A3', block: 'A', typeName: 'Kost 12 Kamar', totalRooms: 12, landArea: 145, buildingArea: 225, price: BigInt(2450000000), status: ClusterUnitStatus.AVAILABLE, gridRow: 1, gridCol: 3, notes: 'Siap bangun / SHM ready' },
    { clusterSlug: 'mulawarman', unitCode: 'A4', block: 'A', typeName: 'Kost 20 Kamar', totalRooms: 20, landArea: 210, buildingArea: 360, price: BigInt(3500000000), status: ClusterUnitStatus.AVAILABLE, gridRow: 1, gridCol: 4, notes: 'Kavling hoek akses 2 muka' },
    { clusterSlug: 'mulawarman', unitCode: 'B1', block: 'B', typeName: 'Kost 12 Kamar', totalRooms: 12, landArea: 140, buildingArea: 220, price: BigInt(2400000000), status: ClusterUnitStatus.AVAILABLE, gridRow: 2, gridCol: 1, notes: 'Row jalan 8 meter' },
    { clusterSlug: 'mulawarman', unitCode: 'B2', block: 'B', typeName: 'Kost 12 Kamar', totalRooms: 12, landArea: 140, buildingArea: 220, price: BigInt(2400000000), status: ClusterUnitStatus.SOLD, gridRow: 2, gridCol: 2, notes: 'Sudah beroperasi penuh' },
    { clusterSlug: 'mulawarman', unitCode: 'B3', block: 'B', typeName: 'Kost 12 Kamar', totalRooms: 12, landArea: 140, buildingArea: 220, price: BigInt(2400000000), status: ClusterUnitStatus.AVAILABLE, gridRow: 2, gridCol: 3, notes: 'Unit favorit dekat taman' },
    { clusterSlug: 'mulawarman', unitCode: 'B7', block: 'B', typeName: 'Kost 20 Kamar', totalRooms: 20, landArea: 205, buildingArea: 355, price: BigInt(3500000000), status: ClusterUnitStatus.BOOKED, gridRow: 2, gridCol: 4, notes: 'Dalam proses akad KPR' },

    // The Tjakra Kost Residence
    { clusterSlug: 'kost-residence', unitCode: 'A1', block: 'A', typeName: 'Tipe 12 Kamar', totalRooms: 12, landArea: 145, buildingArea: 230, price: BigInt(2400000000), status: ClusterUnitStatus.SOLD, gridRow: 1, gridCol: 1, notes: 'Unit percontohan aktif' },
    { clusterSlug: 'kost-residence', unitCode: 'A2', block: 'A', typeName: 'Tipe 12 Kamar', totalRooms: 12, landArea: 145, buildingArea: 230, price: BigInt(2400000000), status: ClusterUnitStatus.AVAILABLE, gridRow: 1, gridCol: 2, notes: 'Hadap selatan, bebas banjir' },
    { clusterSlug: 'kost-residence', unitCode: 'A3', block: 'A', typeName: 'Tipe 20 Kamar', totalRooms: 20, landArea: 215, buildingArea: 365, price: BigInt(3500000000), status: ClusterUnitStatus.BOOKED, gridRow: 1, gridCol: 3, notes: 'Booking fee diterima' },
    { clusterSlug: 'kost-residence', unitCode: 'A4', block: 'A', typeName: 'Tipe 20 Kamar', totalRooms: 20, landArea: 220, buildingArea: 370, price: BigInt(3550000000), status: ClusterUnitStatus.AVAILABLE, gridRow: 1, gridCol: 4, notes: 'Hoek premium 20 kamar' },
    { clusterSlug: 'kost-residence', unitCode: 'B1', block: 'B', typeName: 'Tipe 12 Kamar', totalRooms: 12, landArea: 145, buildingArea: 230, price: BigInt(2400000000), status: ClusterUnitStatus.AVAILABLE, gridRow: 2, gridCol: 1, notes: 'Full furnish + AC + Smart Lock' },
    { clusterSlug: 'kost-residence', unitCode: 'B2', block: 'B', typeName: 'Tipe 12 Kamar', totalRooms: 12, landArea: 145, buildingArea: 230, price: BigInt(2400000000), status: ClusterUnitStatus.SOLD, gridRow: 2, gridCol: 2, notes: 'Terjual kepada investor Jakarta' },
    { clusterSlug: 'kost-residence', unitCode: 'B7', block: 'B', typeName: 'Tipe 20 Kamar', totalRooms: 20, landArea: 210, buildingArea: 360, price: BigInt(3500000000), status: ClusterUnitStatus.AVAILABLE, gridRow: 2, gridCol: 3, notes: 'Promo hemat Rp400 juta berlaku' },
    { clusterSlug: 'kost-residence', unitCode: 'B8', block: 'B', typeName: 'Tipe 20 Kamar', totalRooms: 20, landArea: 210, buildingArea: 360, price: BigInt(3500000000), status: ClusterUnitStatus.AVAILABLE, gridRow: 2, gridCol: 4, notes: 'Dekat area parkir mobil' },

    // The Tjakra Town House
    { clusterSlug: 'town-house', unitCode: 'T1', block: 'T', typeName: 'Mezzanine Town House', totalRooms: 8, landArea: 112, buildingArea: 165, price: BigInt(1950000000), status: ClusterUnitStatus.SOLD, gridRow: 1, gridCol: 1, notes: 'Show unit Town House' },
    { clusterSlug: 'town-house', unitCode: 'T2', block: 'T', typeName: 'Mezzanine Town House', totalRooms: 8, landArea: 112, buildingArea: 165, price: BigInt(1950000000), status: ClusterUnitStatus.AVAILABLE, gridRow: 1, gridCol: 2, notes: 'Carport 2 mobil + taman' },
    { clusterSlug: 'town-house', unitCode: 'T3', block: 'T', typeName: 'Mezzanine Studio', totalRooms: 10, landArea: 128, buildingArea: 195, price: BigInt(2250000000), status: ClusterUnitStatus.BOOKED, gridRow: 1, gridCol: 3, notes: 'Reserved' },
    { clusterSlug: 'town-house', unitCode: 'T4', block: 'T', typeName: 'Executive Town House', totalRooms: 12, landArea: 150, buildingArea: 240, price: BigInt(2850000000), status: ClusterUnitStatus.AVAILABLE, gridRow: 1, gridCol: 4, notes: 'Kavling hoek menghadap timur' },
  ];

  for (const unit of clusterUnits) {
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

  // === Promo Bulanan Dinamis ===
  const existingPromo = await prisma.monthlyPromo.findFirst({ where: { title: 'Promo Spesial Akhir Tahun — Hemat Hingga Rp400 Juta' } });
  if (!existingPromo) {
    await prisma.monthlyPromo.create({
      data: {
        title: 'Promo Spesial Akhir Tahun — Hemat Hingga Rp400 Juta',
        subtitle: 'Berlaku untuk pembelian unit cluster 12 & 20 kamar dengan skema DP KPR 20% + Free Smart Lock & AC tiap kamar.',
        badgeText: 'Promo Terbatas Bulan Ini',
        imageUrl: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=1600&auto=format&fit=crop',
        clusterSlug: null,
        ctaLabel: 'Klaim Promo & Minta Brosur',
        ctaUrl: '#request-brosur',
        startDate: new Date('2026-01-01'),
        endDate: new Date('2027-12-31'),
        isActive: true,
      },
    });
  }

  // === Artikel Blog & Edukasi ===
  const seedArticles = [
    {
      slug: 'panduan-investasi-rumah-kost-eksklusif-tembalang-undip',
      title: 'Panduan Investasi Rumah Kost Eksklusif di Kawasan UNDIP Tembalang',
      excerpt: 'Mengapa kawasan Tembalang Semarang menjadi salah satu hotspot passive income properti kost dengan tingkat okupansi stabil sepanjang tahun.',
      category: 'Edukasi Investasi',
      thumbnail_url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1400&auto=format&fit=crop',
      seo_title: 'Panduan Investasi Rumah Kost Eksklusif Dekat UNDIP Tembalang | The Tjakra',
      seo_desc: 'Pelajari analisis okupansi, strategi harga sewa, dan keuntungan manajemen kos profesional di Jl. Mulawarman Raya, Tembalang, Semarang.',
      content_md: `## Mengapa Tembalang Selalu Diminati Investor Kos?\n\nKawasan **Tembalang – Banyumanik, Kota Semarang** menampung puluhan ribu mahasiswa aktif Universitas Diponegoro (UNDIP), Politeknik Negeri Semarang (Polines), serta tenaga profesional di koridor selatan Semarang.\n\n### 3 Faktor Kunci Keberhasilan Bisnis Kost\n\n1. **Lokasi Dataran Tinggi Bebas Banjir** — Area Jl. Mulawarman Raya berada di kontur tanah tinggi yang sejuk dan nyaman.\n2. **Fasilitas Smart Living** — Penghuni generasi baru memprioritaskan *smart door lock*, WiFi 6 dedicated, kamar mandi dalam, serta keamanan CCTV 24 jam.\n3. **Pengelolaan Profesional On-Site** — Pemilik tidak perlu repot mengurus penagihan sewa, kebersihan, atau perbaikan teknis.\n\n### Simulasikan Potensi Yield Anda\n\nGunakan [Kalkulator ROI The Tjakra](/investasi/kost-residence#simulasi-roi) untuk menghitung proyeksi pendapatan bersih bulanan dan tahunan secara transparan.`,
      is_published: true,
      published_at: new Date('2026-12-01'),
    },
    {
      slug: 'tips-memilih-kamar-kost-nyaman-untuk-mahasiswa-dan-eksekutif',
      title: '5 Kriteria Memilih Kamar Kost Eksklusif untuk Mahasiswa & Eksekutif Muda',
      excerpt: 'Checklist praktis sebelum booking kamar kost di Semarang: keamanan smart lock, akses kampus, hingga transparansi biaya bulanan.',
      category: 'Tips Penghuni',
      thumbnail_url: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?q=80&w=1400&auto=format&fit=crop',
      seo_title: '5 Tips Memilih Kost Eksklusif Dekat UNDIP Semarang | The Tjakra',
      seo_desc: 'Checklist lengkap memilih kamar kost eksklusif di Tembalang Semarang: akses cepat ke UNDIP, sistem smart lock, parkir luas, dan bebas banjir.',
      content_md: `## Memilih Hunian yang Mendukung Produktivitas\n\nTinggal di kost tidak hanya soal tempat tidur. Bagi mahasiswa pascasarjana maupun karyawan, lingkungan tenang dan fasilitas kerja ergonomis menjadi penentu kenyamanan.\n\n### Hal yang Wajib Diperiksa Saat Survei\n\n- **Keamanan Berlapis**: Pastikan tersedia akses kartu/PIN *smart door lock* dan pengawasan CCTV 24 jam.\n- **Kualitas Jaringan Internet**: WiFi stabil untuk kuliah daring maupun kerja jarak jauh.\n- **Lingkungan Bebas Banjir & Parkir Aman**: Kawasan Mulawarman Raya memiliki akses lebar dan area parkir beratap.\n\nIngin cek ketersediaan kamar real-time? Kunjungi [Direktori Sewa Kamar Kost The Tjakra](/kost).`,
      is_published: true,
      published_at: new Date('2026-12-10'),
    },
  ];

  for (const art of seedArticles) {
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
