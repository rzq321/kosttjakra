import type { PrismaClient, RoomStatus, SourceType, KostCategory, ClusterUnitStatus } from '@prisma/client';
import { reconcileInternalRooms } from './roomSync';
import { ADMIN_WHATSAPP } from './whatsapp';

export const SEED_ROOMS = [
  {
    roomNumber: 'A-101',
    floor: 1,
    type: 'Executive Suite',
    sizeSqm: 20,
    priceMonthly: 2200000,
    priceYearly: 24200000,
    description: 'Kamar lantai dasar dengan akses taman dalam dan pencahayaan alami maksimal.',
    location: 'The Tjakra Mulawarman — Jl. Mulawarman Raya, Ring 1 UNDIP Tembalang',
    facilities: ['AC Inverter 1 PK', 'Smart Door Lock', 'Water Heater', 'WiFi 6 Dedicated', 'Smart TV 32"', 'Kamar Mandi Dalam'],
    status: 'AVAILABLE' as RoomStatus,
    smartLockId: 'TJK-BLE-A101',
    kwhMeterId: 'KWH-A101',
    images: [
      'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?q=80&w=1400&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?q=80&w=1400&auto=format&fit=crop',
    ],
  },
  {
    roomNumber: 'A-102',
    floor: 1,
    type: 'Executive Suite',
    sizeSqm: 20,
    priceMonthly: 2200000,
    priceYearly: 24200000,
    description: 'Kamar lantai dasar strategis dekat lounge bersama dan area parkir EV charging.',
    location: 'The Tjakra Mulawarman — Jl. Mulawarman Raya, Ring 1 UNDIP Tembalang',
    facilities: ['AC Inverter 1 PK', 'Smart Door Lock', 'Water Heater', 'WiFi 6 Dedicated', 'Smart TV 32"', 'Kamar Mandi Dalam'],
    status: 'OCCUPIED' as RoomStatus,
    smartLockId: 'TJK-BLE-A102',
    kwhMeterId: 'KWH-A102',
    images: ['https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?q=80&w=1400&auto=format&fit=crop'],
  },
  {
    roomNumber: 'A-103',
    floor: 1,
    type: 'Deluxe Compact',
    sizeSqm: 16,
    priceMonthly: 1850000,
    priceYearly: 20350000,
    description: 'Desain efisien untuk mahasiswa yang membutuhkan ketenangan belajar.',
    location: 'The Tjakra Mulawarman — Jl. Mulawarman Raya, Ring 1 UNDIP Tembalang',
    facilities: ['AC 3/4 PK', 'Smart Door Lock', 'Water Heater', 'WiFi 6', 'Meja Kerja Ergonomis', 'Kamar Mandi Dalam'],
    status: 'AVAILABLE' as RoomStatus,
    smartLockId: 'TJK-BLE-A103',
    kwhMeterId: 'KWH-A103',
    images: ['https://images.unsplash.com/photo-1631049307264-da0ec9d70304?q=80&w=1400&auto=format&fit=crop'],
  },
  {
    roomNumber: 'B-201',
    floor: 2,
    type: 'Mezzanine Studio',
    sizeSqm: 26,
    priceMonthly: 2750000,
    priceYearly: 30250000,
    description: 'Konsep dua tingkat memisahkan ruang kerja di bawah dan area istirahat di atas.',
    location: 'The Tjakra Town House — Koridor Banjarsari, Tembalang',
    facilities: ['Mezzanine Bed', 'AC 1 PK', 'Smart Lock', 'Balkon Pribadi', 'Kulkas Mini', 'WiFi 6 Dedicated'],
    status: 'AVAILABLE' as RoomStatus,
    smartLockId: 'TJK-BLE-B201',
    kwhMeterId: 'KWH-B201',
    images: [
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?q=80&w=1400&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?q=80&w=1400&auto=format&fit=crop',
    ],
  },
  {
    roomNumber: 'B-202',
    floor: 2,
    type: 'Mezzanine Studio',
    sizeSqm: 26,
    priceMonthly: 2750000,
    priceYearly: 30250000,
    description: 'Unit sudut lantai 2 dengan pemandangan perbukitan Tembalang.',
    location: 'The Tjakra Town House — Koridor Banjarsari, Tembalang',
    facilities: ['Mezzanine Bed', 'AC 1 PK', 'Smart Lock', 'Balkon Pribadi', 'Kulkas Mini', 'WiFi 6 Dedicated'],
    status: 'AVAILABLE' as RoomStatus,
    smartLockId: 'TJK-BLE-B202',
    kwhMeterId: 'KWH-B202',
    images: ['https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?q=80&w=1400&auto=format&fit=crop'],
  },
  {
    roomNumber: 'B-203',
    floor: 2,
    type: 'Executive Suite',
    sizeSqm: 21,
    priceMonthly: 2300000,
    priceYearly: 25300000,
    description: 'Unit lantai 2 dengan sirkulasi udara silang dan jendela lebar.',
    location: 'The Tjakra Mulawarman — Jl. Mulawarman Raya, Ring 1 UNDIP Tembalang',
    facilities: ['AC Inverter 1 PK', 'Smart Door Lock', 'Water Heater', 'WiFi 6 Dedicated', 'Smart TV 32"'],
    status: 'MAINTENANCE' as RoomStatus,
    smartLockId: 'TJK-BLE-B203',
    kwhMeterId: 'KWH-B203',
    images: ['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?q=80&w=1400&auto=format&fit=crop'],
  },
];

const CLUSTER_FACILITIES = [
  'Full Furnish 3 Lantai',
  'Free AC Tiap Kamar',
  'Free Water Heater',
  'CCTV 24 Jam',
  'Smart Door Lock System',
  'Area Parkir & EV Charging',
  'Manajemen Kost Hands-Free',
  'Legalitas SHM Terjamin',
];

export const SEED_PACKAGES = [
  {
    title: 'The Tjakra Kost Residence — Tipe 12–14 Kamar',
    slug: 'tipe-12-kamar',
    totalRooms: 12,
    basePrice: BigInt(2800000000),
    discountAmount: BigInt(400000000),
    finalPrice: BigInt(2400000000),
    dpPercentage: 20,
    promoBadge: 'Desember Prestige Deals',
    description:
      'Cluster investasi kos 3 lantai full furnish (12–14 kamar) siap huni dan dikelola hands-free di Ring 1 UNDIP Tembalang.',
    location: 'Jl. Mulawarman Raya, Ring 1 UNDIP Tembalang, Semarang',
    facilities: CLUSTER_FACILITIES,
    images: ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1400&auto=format&fit=crop'],
    isActive: true,
  },
  {
    title: 'The Tjakra Kost Residence — Tipe 21 Kamar',
    slug: 'tipe-20-kamar',
    totalRooms: 21,
    basePrice: BigInt(4050000000),
    discountAmount: BigInt(400000000),
    finalPrice: BigInt(3650000000),
    dpPercentage: 20,
    promoBadge: 'Desember Prestige Deals',
    description:
      'Cluster investasi kos 3 lantai full furnish (21 kamar) dengan estimasi passive income hingga Rp400–420 juta/tahun dan proyeksi ROI 11%–13%.',
    location: 'Jl. Mulawarman Raya, Ring 1 UNDIP Tembalang, Semarang',
    facilities: CLUSTER_FACILITIES,
    images: ['https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=1400&auto=format&fit=crop'],
    isActive: true,
  },
];

export const SEED_CLUSTER_UNITS = [
  // The Tjakra Mulawarman (Blok A1–A7 & B1–B7; B1 & B7 SOLD)
  { clusterSlug: 'mulawarman', unitCode: 'A1', block: 'A', typeName: 'Kost 12–14 Kamar', totalRooms: 12, landArea: 140, buildingArea: 220, price: BigInt(2400000000), status: 'AVAILABLE' as ClusterUnitStatus, gridRow: 1, gridCol: 1, notes: 'Hadap Jl. Mulawarman Raya · 3 Lantai Full Furnish' },
  { clusterSlug: 'mulawarman', unitCode: 'A2', block: 'A', typeName: 'Kost 12–14 Kamar', totalRooms: 12, landArea: 140, buildingArea: 220, price: BigInt(2400000000), status: 'AVAILABLE' as ClusterUnitStatus, gridRow: 1, gridCol: 2, notes: 'Dekat gerbang utama & area parkir EV charging' },
  { clusterSlug: 'mulawarman', unitCode: 'A3', block: 'A', typeName: 'Kost 12–14 Kamar', totalRooms: 14, landArea: 145, buildingArea: 235, price: BigInt(2550000000), status: 'AVAILABLE' as ClusterUnitStatus, gridRow: 1, gridCol: 3, notes: 'Siap bangun · Legalitas SHM' },
  { clusterSlug: 'mulawarman', unitCode: 'A4', block: 'A', typeName: 'Kost 21 Kamar', totalRooms: 21, landArea: 210, buildingArea: 375, price: BigInt(3650000000), status: 'BOOKED' as ClusterUnitStatus, gridRow: 1, gridCol: 4, notes: 'Proses Akad PPJB · Kavling hoek 2 muka' },
  { clusterSlug: 'mulawarman', unitCode: 'A5', block: 'A', typeName: 'Kost 12–14 Kamar', totalRooms: 12, landArea: 140, buildingArea: 220, price: BigInt(2400000000), status: 'AVAILABLE' as ClusterUnitStatus, gridRow: 1, gridCol: 5, notes: 'Akses row jalan 8 meter' },
  { clusterSlug: 'mulawarman', unitCode: 'A6', block: 'A', typeName: 'Kost 12–14 Kamar', totalRooms: 14, landArea: 145, buildingArea: 235, price: BigInt(2550000000), status: 'AVAILABLE' as ClusterUnitStatus, gridRow: 1, gridCol: 6, notes: 'Sirkulasi udara silang optimal' },
  { clusterSlug: 'mulawarman', unitCode: 'A7', block: 'A', typeName: 'Kost 21 Kamar', totalRooms: 21, landArea: 210, buildingArea: 375, price: BigInt(3650000000), status: 'AVAILABLE' as ClusterUnitStatus, gridRow: 1, gridCol: 7, notes: 'Unit ujung koridor · Parkir lega' },
  { clusterSlug: 'mulawarman', unitCode: 'B1', block: 'B', typeName: 'Kost 12–14 Kamar', totalRooms: 12, landArea: 140, buildingArea: 220, price: BigInt(2400000000), status: 'SOLD' as ClusterUnitStatus, gridRow: 2, gridCol: 1, notes: 'Sold · Akad PPJB selesai' },
  { clusterSlug: 'mulawarman', unitCode: 'B2', block: 'B', typeName: 'Kost 12–14 Kamar', totalRooms: 12, landArea: 140, buildingArea: 220, price: BigInt(2400000000), status: 'AVAILABLE' as ClusterUnitStatus, gridRow: 2, gridCol: 2, notes: 'Unit strategis 3 lantai full furnish' },
  { clusterSlug: 'mulawarman', unitCode: 'B3', block: 'B', typeName: 'Kost 12–14 Kamar', totalRooms: 14, landArea: 145, buildingArea: 235, price: BigInt(2550000000), status: 'AVAILABLE' as ClusterUnitStatus, gridRow: 2, gridCol: 3, notes: 'Dekat taman komunal & EV charging' },
  { clusterSlug: 'mulawarman', unitCode: 'B4', block: 'B', typeName: 'Kost 12–14 Kamar', totalRooms: 12, landArea: 140, buildingArea: 220, price: BigInt(2400000000), status: 'AVAILABLE' as ClusterUnitStatus, gridRow: 2, gridCol: 4, notes: 'Manajemen kost hands-free' },
  { clusterSlug: 'mulawarman', unitCode: 'B5', block: 'B', typeName: 'Kost 12–14 Kamar', totalRooms: 12, landArea: 140, buildingArea: 220, price: BigInt(2400000000), status: 'AVAILABLE' as ClusterUnitStatus, gridRow: 2, gridCol: 5, notes: 'Ring 1 UNDIP Tembalang' },
  { clusterSlug: 'mulawarman', unitCode: 'B6', block: 'B', typeName: 'Kost 12–14 Kamar', totalRooms: 14, landArea: 145, buildingArea: 235, price: BigInt(2550000000), status: 'AVAILABLE' as ClusterUnitStatus, gridRow: 2, gridCol: 6, notes: 'Siap skema KPR DP 20%' },
  { clusterSlug: 'mulawarman', unitCode: 'B7', block: 'B', typeName: 'Kost 21 Kamar', totalRooms: 21, landArea: 205, buildingArea: 370, price: BigInt(3650000000), status: 'SOLD' as ClusterUnitStatus, gridRow: 2, gridCol: 7, notes: 'Sold · Akad PPJB selesai' },

  // The Tjakra Kost Residence (Blok A1–A7 & B1–B7; B1 & B7 SOLD)
  { clusterSlug: 'kost-residence', unitCode: 'A1', block: 'A', typeName: 'Tipe 12–14 Kamar', totalRooms: 12, landArea: 145, buildingArea: 230, price: BigInt(2400000000), status: 'AVAILABLE' as ClusterUnitStatus, gridRow: 1, gridCol: 1, notes: '3 Lantai Full Furnish · Mulai Rp2,4 M' },
  { clusterSlug: 'kost-residence', unitCode: 'A2', block: 'A', typeName: 'Tipe 12–14 Kamar', totalRooms: 12, landArea: 145, buildingArea: 230, price: BigInt(2400000000), status: 'AVAILABLE' as ClusterUnitStatus, gridRow: 1, gridCol: 2, notes: 'Hadap selatan, bebas banjir' },
  { clusterSlug: 'kost-residence', unitCode: 'A3', block: 'A', typeName: 'Tipe 12–14 Kamar', totalRooms: 14, landArea: 150, buildingArea: 245, price: BigInt(2550000000), status: 'AVAILABLE' as ClusterUnitStatus, gridRow: 1, gridCol: 3, notes: 'Dukungan parkir & EV charging' },
  { clusterSlug: 'kost-residence', unitCode: 'A4', block: 'A', typeName: 'Tipe 21 Kamar', totalRooms: 21, landArea: 220, buildingArea: 380, price: BigInt(3650000000), status: 'BOOKED' as ClusterUnitStatus, gridRow: 1, gridCol: 4, notes: 'Proses Akad PPJB · Hoek 21 kamar' },
  { clusterSlug: 'kost-residence', unitCode: 'A5', block: 'A', typeName: 'Tipe 12–14 Kamar', totalRooms: 12, landArea: 145, buildingArea: 230, price: BigInt(2400000000), status: 'AVAILABLE' as ClusterUnitStatus, gridRow: 1, gridCol: 5, notes: 'Proyeksi ROI 11%–13% / tahun' },
  { clusterSlug: 'kost-residence', unitCode: 'A6', block: 'A', typeName: 'Tipe 12–14 Kamar', totalRooms: 14, landArea: 150, buildingArea: 245, price: BigInt(2550000000), status: 'AVAILABLE' as ClusterUnitStatus, gridRow: 1, gridCol: 6, notes: 'Manajemen kost hands-free' },
  { clusterSlug: 'kost-residence', unitCode: 'A7', block: 'A', typeName: 'Tipe 21 Kamar', totalRooms: 21, landArea: 215, buildingArea: 375, price: BigInt(3650000000), status: 'AVAILABLE' as ClusterUnitStatus, gridRow: 1, gridCol: 7, notes: 'Est. passive income s/d Rp400–420 jt/thn' },
  { clusterSlug: 'kost-residence', unitCode: 'B1', block: 'B', typeName: 'Tipe 12–14 Kamar', totalRooms: 12, landArea: 145, buildingArea: 230, price: BigInt(2400000000), status: 'SOLD' as ClusterUnitStatus, gridRow: 2, gridCol: 1, notes: 'Sold · Akad PPJB selesai' },
  { clusterSlug: 'kost-residence', unitCode: 'B2', block: 'B', typeName: 'Tipe 12–14 Kamar', totalRooms: 12, landArea: 145, buildingArea: 230, price: BigInt(2400000000), status: 'AVAILABLE' as ClusterUnitStatus, gridRow: 2, gridCol: 2, notes: 'Full furnish + AC + Smart Lock' },
  { clusterSlug: 'kost-residence', unitCode: 'B3', block: 'B', typeName: 'Tipe 12–14 Kamar', totalRooms: 14, landArea: 150, buildingArea: 245, price: BigInt(2550000000), status: 'AVAILABLE' as ClusterUnitStatus, gridRow: 2, gridCol: 3, notes: 'Ring 1 UNDIP Tembalang' },
  { clusterSlug: 'kost-residence', unitCode: 'B4', block: 'B', typeName: 'Tipe 12–14 Kamar', totalRooms: 12, landArea: 145, buildingArea: 230, price: BigInt(2400000000), status: 'AVAILABLE' as ClusterUnitStatus, gridRow: 2, gridCol: 4, notes: 'Skema Cash Keras, Bertahap & KPR DP 20%' },
  { clusterSlug: 'kost-residence', unitCode: 'B5', block: 'B', typeName: 'Tipe 12–14 Kamar', totalRooms: 12, landArea: 145, buildingArea: 230, price: BigInt(2400000000), status: 'AVAILABLE' as ClusterUnitStatus, gridRow: 2, gridCol: 5, notes: 'Legalitas SHM terjamin' },
  { clusterSlug: 'kost-residence', unitCode: 'B6', block: 'B', typeName: 'Tipe 21 Kamar', totalRooms: 21, landArea: 210, buildingArea: 375, price: BigInt(3650000000), status: 'AVAILABLE' as ClusterUnitStatus, gridRow: 2, gridCol: 6, notes: 'Berlaku promo Desember Prestige Deals' },
  { clusterSlug: 'kost-residence', unitCode: 'B7', block: 'B', typeName: 'Tipe 21 Kamar', totalRooms: 21, landArea: 210, buildingArea: 375, price: BigInt(3650000000), status: 'SOLD' as ClusterUnitStatus, gridRow: 2, gridCol: 7, notes: 'Sold · Akad PPJB selesai' },

  // The Tjakra Town House
  { clusterSlug: 'town-house', unitCode: 'T1', block: 'T', typeName: 'Dual-Use 3 Lantai (12 Kamar)', totalRooms: 12, landArea: 140, buildingArea: 220, price: BigInt(2400000000), status: 'SOLD' as ClusterUnitStatus, gridRow: 1, gridCol: 1, notes: 'Show unit Town House' },
  { clusterSlug: 'town-house', unitCode: 'T2', block: 'T', typeName: 'Dual-Use 3 Lantai (12 Kamar)', totalRooms: 12, landArea: 140, buildingArea: 220, price: BigInt(2400000000), status: 'AVAILABLE' as ClusterUnitStatus, gridRow: 1, gridCol: 2, notes: 'Parkir luas + dukungan EV charging' },
  { clusterSlug: 'town-house', unitCode: 'T3', block: 'T', typeName: 'Dual-Use 3 Lantai (14 Kamar)', totalRooms: 14, landArea: 150, buildingArea: 240, price: BigInt(2650000000), status: 'BOOKED' as ClusterUnitStatus, gridRow: 1, gridCol: 3, notes: 'Reserved' },
  { clusterSlug: 'town-house', unitCode: 'T4', block: 'T', typeName: 'Dual-Use Executive (21 Kamar)', totalRooms: 21, landArea: 210, buildingArea: 370, price: BigInt(3650000000), status: 'AVAILABLE' as ClusterUnitStatus, gridRow: 1, gridCol: 4, notes: 'Kavling hoek menghadap timur' },
];

export const SEED_PROMOS = [
  {
    id: 'demo-promo-desember',
    title: 'Desember Prestige Deals (Free Wuling Air ev — tanpa diundi)',
    subtitle:
      'Program eksklusif pembelian unit cluster 3 lantai The Tjakra di Ring 1 UNDIP Tembalang — langsung dapatkan 1 unit Wuling Air ev tanpa diundi sesuai syarat & ketentuan berlaku.',
    badgeText: 'Desember Prestige Deals',
    imageUrl: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=1600&auto=format&fit=crop',
    clusterSlug: null,
    ctaLabel: 'Klaim Desember Prestige Deals',
    ctaUrl: '#request-brosur',
    startDate: new Date('2026-12-01'),
    endDate: new Date('2027-03-31'),
    isActive: true,
  },
];

export const SEED_ARTICLES = [
  {
    slug: 'panduan-investasi-rumah-kost-eksklusif-tembalang-undip',
    title: 'Panduan Investasi Rumah Kost Eksklusif di Ring 1 UNDIP Tembalang',
    excerpt:
      'Mengapa kawasan Ring 1 UNDIP Tembalang Semarang menjadi hotspot passive income properti kost dengan proyeksi ROI 11%–13%/tahun.',
    category: 'Edukasi Investasi',
    thumbnail_url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1400&auto=format&fit=crop',
    seo_title: 'Panduan Investasi Rumah Kost Eksklusif Ring 1 UNDIP Tembalang | The Tjakra',
    seo_desc:
      'Pelajari analisis okupansi, tipe 12–14 & 21 kamar, dan keuntungan manajemen kos hands-free di Jl. Mulawarman Raya, Tembalang, Semarang.',
    content_md: `## Mengapa Ring 1 UNDIP Tembalang Selalu Diminati Investor Kos?\n\nKawasan **Tembalang – Banyumanik, Kota Semarang** menampung puluhan ribu mahasiswa aktif Universitas Diponegoro (UNDIP), Politeknik Negeri Semarang (Polines), serta tenaga profesional.\n\n### 3 Faktor Kunci Keberhasilan Bisnis Kost\n\n1. **Lokasi Dataran Tinggi Bebas Banjir** — Area Jl. Mulawarman Raya berada di kontur tanah tinggi yang sejuk dan nyaman.\n2. **Fasilitas Modern 3 Lantai & EV Charging** — Penghuni generasi baru memprioritaskan *smart door lock*, WiFi 6 dedicated, kamar mandi dalam, area parkir luas, dan dukungan EV charging.\n3. **Manajemen Hands-Free** — Staf on-site, *maintenance*, operasional harian, dan keterisian dikelola profesional dengan estimasi passive income hingga Rp400–420 juta/tahun.\n\n### Simulasikan Proyeksi ROI Anda\n\nGunakan [Kalkulator ROI The Tjakra](/investasi/kost-residence#simulasi-roi) untuk menghitung proyeksi pendapatan bersih bulanan dan tahunan secara transparan.`,
    is_published: true,
    published_at: new Date('2026-12-01'),
  },
  {
    slug: 'tips-memilih-kamar-kost-nyaman-untuk-mahasiswa-dan-eksekutif',
    title: '5 Kriteria Memilih Kamar Kost Eksklusif untuk Mahasiswa & Eksekutif Muda',
    excerpt:
      'Checklist praktis sebelum booking kamar kost di Semarang: keamanan smart lock, akses Ring 1 UNDIP, parkir & EV charging, serta transparansi biaya.',
    category: 'Tips Penghuni',
    thumbnail_url: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?q=80&w=1400&auto=format&fit=crop',
    seo_title: '5 Tips Memilih Kost Eksklusif Dekat UNDIP Semarang | The Tjakra',
    seo_desc:
      'Checklist lengkap memilih kamar kost eksklusif di Tembalang Semarang: akses cepat ke UNDIP, sistem smart lock, parkir luas, dan bebas banjir.',
    content_md: `## Memilih Hunian yang Mendukung Produktivitas\n\nTinggal di kost tidak hanya soal tempat tidur. Bagi mahasiswa pascasarjana maupun karyawan, lingkungan tenang dan fasilitas kerja ergonomis menjadi penentu kenyamanan.\n\n### Hal yang Wajib Diperiksa Saat Survei\n\n- **Keamanan Berlapis**: Pastikan tersedia akses *smart door lock* dan pengawasan CCTV 24 jam.\n- **Kualitas Jaringan Internet**: WiFi stabil untuk kuliah daring maupun kerja jarak jauh.\n- **Lingkungan Bebas Banjir & Parkir Aman**: Kawasan Mulawarman Raya memiliki akses lebar row 8 meter dan area parkir tertata.\n\nIngin cek ketersediaan kamar real-time? Kunjungi [Direktori Sewa Kamar Kost The Tjakra](/kost).`,
    is_published: true,
    published_at: new Date('2026-12-10'),
  },
  {
    slug: 'progres-akad-ppjb-dan-desember-prestige-deals-the-tjakra',
    title: 'Update Kawasan: Proses Akad PPJB Blok B1, B7, A4 & Desember Prestige Deals',
    excerpt:
      'Dokumentasi progres konstruksi peletakan batu pertama, proses akad PPJB unit awal, serta program Desember Prestige Deals berhadiah Wuling Air ev.',
    category: 'Kabar Kawasan',
    thumbnail_url: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=1400&auto=format&fit=crop',
    seo_title: 'Update Kawasan & Desember Prestige Deals | The Tjakra Tembalang',
    seo_desc:
      'Pantau progres pembangunan The Tjakra Tembalang, akad PPJB Blok B1, B7, A4, serta promo Desember Prestige Deals Free Wuling Air ev tanpa diundi.',
    content_md: `## Komitmen Konstruksi & Legalitas Transparan\n\nSejak seremoni peletakan batu pertama di koridor Jl. Mulawarman Raya, pembangunan kawasan The Tjakra terus melaju sesuai jadwal dan diikuti proses akad PPJB pada **Blok B1, B7, dan A4**.\n\n### Program Desember Prestige Deals\n\nUntuk periode promo aktif bulan ini, setiap pemesanan unit cluster berkesempatan langsung menikmati program **Desember Prestige Deals (Free Wuling Air ev — tanpa diundi)** sesuai ketentuan yang berlaku.\n\nCek ketersediaan kavling terkini di [Siteplan Interaktif The Tjakra Mulawarman](/investasi/mulawarman#siteplan).`,
    is_published: true,
    published_at: new Date('2026-12-15'),
  },
];

export const SEED_PARTNER_PROPERTIES = [
  {
    name: 'Kost Putri Griya Banjarsari Asri',
    slug: 'griya-banjarsari-asri-mitra',
    ownerName: 'Ibu Ratna Dewi',
    ownerWhatsapp: ADMIN_WHATSAPP,
    sourceType: 'PARTNER_MITRA' as SourceType,
    kostCategory: 'PUTRI' as KostCategory,
    description:
      'Kost putri tenang di area Banjarsari Tembalang, 4 menit ke gerbang UNDIP dengan dapur bersama dan keamanan 24 jam.',
    address: 'Jl. Banjarsari Selatan No. 18, Tembalang',
    district: 'Tembalang',
    distanceToCampusKm: 0.9,
    generalFacilities: ['WiFi', 'AC', 'KM Dalam', 'Parkir', 'Dapur Bersama'],
    rules: ['Khusus putri (mahasiswi/karyawati)', 'Tamu pria hanya di ruang tamu hingga pukul 21.00 WIB'],
    isVerified: true,
    isPublished: true,
    rooms: [
      {
        roomNameOrNumber: 'M-01',
        priceMonthly: 1450000,
        priceYearly: 15950000,
        roomSize: '14 m²',
        roomType: 'Standard AC',
        floor: 1,
        description: 'Kamar nyaman lantai 1 lengkap kasur springbed, meja belajar, dan kamar mandi dalam.',
        roomFacilities: ['AC', 'KM Dalam', 'WiFi', 'Full Furnish'],
        availabilityStatus: 'AVAILABLE' as RoomStatus,
        images: ['https://images.unsplash.com/photo-1631049307264-da0ec9d70304?q=80&w=1400&auto=format&fit=crop'],
      },
      {
        roomNameOrNumber: 'M-02',
        priceMonthly: 1600000,
        priceYearly: 17600000,
        roomSize: '16 m²',
        roomType: 'Deluxe Balkon',
        floor: 2,
        description: 'Kamar lantai 2 menghadap taman dengan jendela lebar dan water heater.',
        roomFacilities: ['AC', 'Water Heater', 'KM Dalam', 'WiFi', 'Full Furnish'],
        availabilityStatus: 'AVAILABLE' as RoomStatus,
        images: ['https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?q=80&w=1400&auto=format&fit=crop'],
      },
    ],
  },
];

let bootstrapPromise: Promise<void> | null = null;

/**
 * Menjaga database tetap memiliki data awal demo yang sinkron antara Admin & Portal Publik
 * tanpa menimpa perubahan yang sudah dilakukan pengelola di database.
 */
export async function ensureDemoCatalog(db: PrismaClient): Promise<void> {
  if (bootstrapPromise) return bootstrapPromise;

  bootstrapPromise = (async () => {
    try {
      const [roomCount, propCount, pkgCount, unitCount, promoCount, articleCount] = await Promise.all([
        db.room.count(),
        db.kostProperty.count(),
        db.clusterPackage.count(),
        db.clusterUnit.count(),
        db.monthlyPromo.count(),
        db.article.count(),
      ]);

      const needsRooms = roomCount === 0;
      const needsProps = propCount === 0;
      const needsPkgs = pkgCount === 0;
      const needsUnits = unitCount < 20;
      const needsPromos = promoCount === 0;
      const needsArticles = articleCount === 0;

      if (!needsRooms && !needsProps && !needsPkgs && !needsUnits && !needsPromos && !needsArticles) {
        return;
      }

      if (needsRooms) {
        for (const r of SEED_ROOMS) {
          await db.room.upsert({
            where: { roomNumber: r.roomNumber },
            update: {},
            create: {
              roomNumber: r.roomNumber,
              floor: r.floor,
              type: r.type,
              sizeSqm: r.sizeSqm,
              priceMonthly: r.priceMonthly,
              priceYearly: r.priceYearly,
              description: r.description,
              location: r.location,
              imageUrl: r.images[0] ?? null,
              images: r.images,
              facilities: r.facilities,
              status: r.status,
              smartLockId: r.smartLockId,
              kwhMeterId: r.kwhMeterId,
            },
          });
        }
      }

      if (needsProps) {
        const internalProp = await db.kostProperty.upsert({
          where: { slug: 'the-tjakra-mulawarman' },
          update: {},
          create: {
            ownerName: 'Manajemen The Tjakra',
            ownerWhatsapp: ADMIN_WHATSAPP,
            name: 'The Tjakra Mulawarman',
            slug: 'the-tjakra-mulawarman',
            sourceType: 'INTERNAL_TJAKRA',
            kostCategory: 'CAMPUR',
            description:
              'Kos eksklusif 3 lantai smart living di Jl. Mulawarman Raya, Ring 1 UNDIP Tembalang dengan fasilitas lengkap & manajemen on-site.',
            address: 'Jl. Mulawarman Raya, Tembalang, Banyumanik, Kota Semarang',
            district: 'Tembalang',
            distanceToCampusKm: 0.8,
            generalFacilities: ['WiFi 6', 'Parkir & EV Charging', 'Laundry', 'Dapur Bersama', 'Lounge', 'CCTV 24 Jam', 'Smart Lock'],
            rules: ['Jam malam fleksibel dengan smart lock', 'Bukan untuk pasangan tanpa surat nikah', 'Dilarang merokok di area umum'],
            isVerified: true,
            isPublished: true,
            approvalStatus: 'APPROVED',
          },
        });

        await reconcileInternalRooms(db);

        for (const mp of SEED_PARTNER_PROPERTIES) {
          const createdProp = await db.kostProperty.upsert({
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
            await db.kostRoom.upsert({
              where: {
                propertyId_roomNameOrNumber: {
                  propertyId: createdProp.id,
                  roomNameOrNumber: mr.roomNameOrNumber,
                },
              },
              update: {},
              create: {
                propertyId: createdProp.id,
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
        void internalProp;
      }

      if (needsPkgs) {
        for (const pkg of SEED_PACKAGES) {
          await db.clusterPackage.upsert({
            where: { slug: pkg.slug },
            update: {},
            create: pkg,
          });
        }
      }

      if (needsUnits) {
        for (const unit of SEED_CLUSTER_UNITS) {
          await db.clusterUnit.upsert({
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
      }

      if (needsPromos) {
        for (const pr of SEED_PROMOS) {
          await db.monthlyPromo.create({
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

      if (needsArticles) {
        for (const art of SEED_ARTICLES) {
          await db.article.upsert({
            where: { slug: art.slug },
            update: {},
            create: art,
          });
        }
      }
    } catch (err) {
      // Abaikan jika database sedang offline; fallback UI akan dipakai
      console.warn('[ensureDemoCatalog skipped]:', (err as Error)?.message || err);
    } finally {
      // Izinkan pengecekan ulang pada siklus berikutnya jika sebelumnya gagal
      setTimeout(() => {
        bootstrapPromise = null;
      }, 15_000);
    }
  })();

  return bootstrapPromise;
}

export const DEMO_FALLBACK = {
  packages: SEED_PACKAGES.map((p, idx) => ({
    id: `demo-pkg-${idx + 1}`,
    title: p.title,
    slug: p.slug,
    totalRooms: p.totalRooms,
    basePrice: Number(p.basePrice),
    discountAmount: Number(p.discountAmount),
    finalPrice: Number(p.finalPrice),
    dpPercentage: p.dpPercentage,
    promoBadge: p.promoBadge,
    location: p.location,
    description: p.description,
    facilities: p.facilities,
    images: p.images,
  })),
  units: SEED_CLUSTER_UNITS.map((u, idx) => ({
    id: `demo-unit-${u.clusterSlug}-${u.unitCode}-${idx}`,
    clusterSlug: u.clusterSlug,
    unitCode: u.unitCode,
    block: u.block,
    typeName: u.typeName,
    totalRooms: u.totalRooms,
    landArea: u.landArea,
    buildingArea: u.buildingArea,
    price: Number(u.price),
    status: u.status,
    gridRow: u.gridRow,
    gridCol: u.gridCol,
    notes: u.notes,
  })),
  promos: SEED_PROMOS,
  articles: SEED_ARTICLES.map((a, idx) => ({
    id: `demo-art-${idx + 1}`,
    ...a,
    createdAt: a.published_at,
    updatedAt: a.published_at,
  })),
  properties: [
    {
      id: 'demo-prop-tjakra',
      name: 'The Tjakra Mulawarman',
      slug: 'the-tjakra-mulawarman',
      sourceType: 'INTERNAL_TJAKRA',
      kostCategory: 'CAMPUR',
      description:
        'Kos eksklusif 3 lantai smart living di Jl. Mulawarman Raya, Ring 1 UNDIP Tembalang dengan fasilitas lengkap & manajemen on-site.',
      address: 'Jl. Mulawarman Raya, Tembalang, Banyumanik, Kota Semarang',
      district: 'Tembalang',
      distanceToCampusKm: 0.8,
      generalFacilities: ['WiFi 6', 'Parkir & EV Charging', 'Laundry', 'Dapur Bersama', 'Lounge', 'CCTV 24 Jam', 'Smart Lock'],
      rules: ['Jam malam fleksibel dengan smart lock', 'Bukan untuk pasangan tanpa surat nikah'],
      isVerified: true,
      isPublished: true,
      approvalStatus: 'APPROVED',
      rooms: SEED_ROOMS.map((r, idx) => ({
        id: `demo-room-${idx + 1}`,
        propertyId: 'demo-prop-tjakra',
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
      })),
    },
    ...SEED_PARTNER_PROPERTIES.map((mp, idx) => ({
      id: `demo-prop-mitra-${idx + 1}`,
      ...mp,
      isVerified: true,
      isPublished: true,
      approvalStatus: 'APPROVED',
      rooms: mp.rooms.map((mr, rIdx) => ({
        id: `demo-mitra-room-${idx + 1}-${rIdx + 1}`,
        propertyId: `demo-prop-mitra-${idx + 1}`,
        ...mr,
        location: mp.address,
      })),
    })),
  ],
};
