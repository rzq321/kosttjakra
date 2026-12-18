const ACCESS_POINTS = [
  { name: 'Kampus UNDIP Tembalang (Ring 1)', desc: 'Akses terdekat via Jl. Mulawarman Raya – Banjarsari', minutes: '±4–6', unit: 'menit' },
  { name: 'Politeknik Negeri Semarang (Polines)', desc: '2,8 km akses langsung tanpa putar balik jauh', minutes: '±7', unit: 'menit' },
  { name: 'RS Nasional Diponegoro (RSND)', desc: '3,1 km layanan kesehatan & UGD 24 jam', minutes: '±8', unit: 'menit' },
  { name: 'Gerbang Tol Tembalang', desc: '2,0 km menuju Simpang Lima / Bandara A. Yani (±20 menit)', minutes: '±5', unit: 'menit' },
];

export interface ClusterDefinition {
  slug: 'mulawarman' | 'kost-residence' | 'town-house';
  name: string;
  tagline: string;
  badge: string;
  heroTitle: string;
  heroSubtitle: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  address: string;
  heroImage: string;
  priceRangeLabel: string;
  roomCapacityLabel: string;
  projectedRoiLabel: string;
  projectedIncomeLabel: string;
  minPrice: number;
  maxPrice: number;
  defaultRooms: number;
  highlights: string[];
  access: { name: string; desc: string; minutes: string; unit: string }[];
}

export const CLUSTERS: ClusterDefinition[] = [
  {
    slug: 'mulawarman',
    name: 'The Tjakra Mulawarman',
    tagline: 'Kawasan Kos Eksklusif & Smart Living Ring 1 UNDIP',
    badge: 'Cluster Flagship · Ring 1 UNDIP Tembalang',
    heroTitle: 'The Tjakra Mulawarman — Investasi & Hunian Smart Living Ring 1 UNDIP',
    heroSubtitle:
      'Berlokasi di koridor utama Jl. Mulawarman Raya Tembalang dengan bangunan 3 lantai full furnish, area parkir & EV charging, serta okupansi tinggi mahasiswa UNDIP.',
    description:
      'Cluster flagship The Tjakra Mulawarman memadukan hunian kost eksklusif 3 lantai berstandar hotel dengan smart door lock, area parkir luas & EV charging, manajemen on-site 24 jam, serta captive market mahasiswa UNDIP dan Polines.',
    seoTitle: 'Investasi Cluster The Tjakra Mulawarman Semarang — Ring 1 UNDIP Tembalang',
    seoDescription:
      'Miliki unit cluster kost & kavling investasi The Tjakra Mulawarman di Jl. Mulawarman Raya, Tembalang, Semarang. Tipe 12–14 kamar mulai Rp2,4 M, siteplan real-time & simulasi ROI 11%–13%.',
    address: 'Jl. Mulawarman Raya, Kel. Pedalangan / Kramas, Kec. Banyumanik – Tembalang, Kota Semarang, Jawa Tengah 50268',
    heroImage: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=2400&auto=format&fit=crop',
    priceRangeLabel: 'Mulai Rp2,4 M',
    roomCapacityLabel: '12–14 Kamar · 3 Lantai Full Furnish',
    projectedRoiLabel: 'Proyeksi ROI 11%–13% / thn',
    projectedIncomeLabel: 'Est. Passive Income s/d Rp400–420 jt/thn',
    minPrice: 2_400_000_000,
    maxPrice: 3_650_000_000,
    defaultRooms: 12,
    highlights: [
      'Ring 1 UNDIP Tembalang (±4–6 menit ke gerbang utama kampus)',
      'Bangunan 3 lantai full furnish dengan area parkir & EV charging',
      'Smart Door Lock, CCTV 24 jam & kawasan dataran tinggi bebas banjir',
      'Manajemen kost hands-free termasuk staf, maintenance & keterisian',
    ],
    access: ACCESS_POINTS,
  },
  {
    slug: 'kost-residence',
    name: 'The Tjakra Kost Residence',
    tagline: 'Cluster Investasi Kos 12–14 & 21 Kamar Hands-Free',
    badge: 'Best Seller Investor · Passive Income 11%–13%',
    heroTitle: 'The Tjakra Kost Residence — Cluster Kos 12–14 & 21 Kamar Siap Kelola',
    heroSubtitle:
      'Paket investasi rumah kost 3 lantai full furnish mulai Rp2,4 M (12–14 kamar) hingga mulai Rp3,65 M (21 kamar), proyeksi ROI hingga 11%–13% dan estimasi passive income hingga Rp400–420 juta/tahun.',
    description:
      'Dirancang khusus bagi investor properti yang menginginkan arus kas pasif stabil di Ring 1 UNDIP Tembalang. Tersedia tipe 12–14 kamar dan tipe 21 kamar lengkap dengan legalitas SHM serta manajemen kost hands-free.',
    seoTitle: 'Investasi The Tjakra Kost Residence Tembalang — Tipe 12–14 & 21 Kamar',
    seoDescription:
      'Penjualan unit cluster The Tjakra Kost Residence (12–14 kamar mulai Rp2,4 M & 21 kamar mulai Rp3,65 M) di Tembalang, Semarang. Cek siteplan Blok A1–A7 & B1–B7, proyeksi ROI 11%–13%, dan jadwal survei.',
    address: 'Jl. Mulawarman Raya, Area Banjarsari – Tembalang, Kota Semarang, Jawa Tengah 50268',
    heroImage: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=2400&auto=format&fit=crop',
    priceRangeLabel: 'Rp2,4 M – Rp3,65 M+',
    roomCapacityLabel: '12–14 & 21 Kamar · 3 Lantai Full Furnish',
    projectedRoiLabel: 'Proyeksi ROI 11%–13% / thn',
    projectedIncomeLabel: 'Est. Passive Income s/d Rp400–420 jt/thn',
    minPrice: 2_400_000_000,
    maxPrice: 3_650_000_000,
    defaultRooms: 21,
    highlights: [
      'Tipe 12–14 kamar mulai Rp2,4 M & tipe 21 kamar mulai Rp3,65 M',
      'Proyeksi ROI 11%–13% & estimasi passive income hingga Rp400–420 jt/thn',
      'Manajemen kost hands-free: staf, maintenance, operasional & okupansi',
      'Legalitas SHM & skema Cash Keras, Bertahap, serta KPR DP 20%',
    ],
    access: ACCESS_POINTS,
  },
  {
    slug: 'town-house',
    name: 'The Tjakra Town House',
    tagline: 'Hunian Dual-Use & Town House Modern 3 Lantai Tembalang',
    badge: 'Cluster Dual-Use · Hunian & Investasi',
    heroTitle: 'The Tjakra Town House — Hunian & Investasi Dual-Use Modern di Tembalang',
    heroSubtitle:
      'Konsep hunian modern 3 lantai bernuansa privat untuk keluarga, dosen, maupun aset sewa dual-use kelas eksekutif dengan area parkir dan EV charging.',
    description:
      'The Tjakra Town House menawarkan unit hunian bergaya arsitektur tropis modern dan ruang mezzanine studio dengan sirkulasi udara silang, area parkir luas berfasilitas EV charging, serta akses cepat ke Tol Tembalang dan UNDIP.',
    seoTitle: 'The Tjakra Town House Tembalang Semarang — Hunian & Investasi Dual-Use',
    seoDescription:
      'Jelajahi unit cluster The Tjakra Town House di Tembalang–Banyumanik, Semarang. Lihat siteplan blok tersedia, simulasi ROI sewa eksekutif, dan jadwalkan kunjungan.',
    address: 'Koridor Banjarsari – Jl. Mulawarman Raya, Tembalang, Kota Semarang, Jawa Tengah 50268',
    heroImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=2400&auto=format&fit=crop',
    priceRangeLabel: 'Mulai Rp2,4 M',
    roomCapacityLabel: 'Dual-Use 3 Lantai · Mezzanine & Kost Eksekutif',
    projectedRoiLabel: 'Proyeksi ROI 11%–13% / thn',
    projectedIncomeLabel: 'Potensi Sewa Eksekutif Stabil',
    minPrice: 2_400_000_000,
    maxPrice: 3_650_000_000,
    defaultRooms: 12,
    highlights: [
      'Desain modern 3 lantai untuk hunian privat maupun sewa dual-use',
      'Target pasar dosen, pascasarjana, dan eksekutif muda Semarang',
      'Akses ±5 menit ke Gerbang Tol Tembalang & Ring 1 UNDIP',
      'One-gate security, row jalan lebar, parkir & EV charging station',
    ],
    access: ACCESS_POINTS,
  },
];

export const CLUSTER_BY_SLUG: Record<string, ClusterDefinition> = Object.fromEntries(
  CLUSTERS.map((c) => [c.slug, c])
);

const TYPE_TO_CLUSTER: Record<string, string> = {
  'Executive Suite': 'The Tjakra Kost Residence',
  'Mezzanine Studio': 'The Tjakra Town House',
  'Deluxe Compact': 'The Tjakra Mulawarman',
};

export const clusterOfRoom = (room: { type: string }) => {
  return TYPE_TO_CLUSTER[room.type] ?? CLUSTERS[0].name;
};
