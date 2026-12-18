const ACCESS_POINTS = [
  { name: 'Universitas Diponegoro (UNDIP)', desc: '2,4 km via Jl. Mulawarman Raya – Jl. Prof. Soedarto', minutes: '±6', unit: 'menit' },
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
    tagline: 'Kawasan Kos Eksklusif & Smart Living Utama',
    badge: 'Cluster Flagship · Mulawarman Raya',
    heroTitle: 'The Tjakra Mulawarman — Investasi & Hunian Smart Living Strategis UNDIP',
    heroSubtitle:
      'Berlokasi di koridor utama Jl. Mulawarman Raya Tembalang dengan okupansi tinggi mahasiswa UNDIP & profesional muda.',
    description:
      'Cluster flagship The Tjakra Mulawarman memadukan hunian kost eksklusif berstandar hotel dengan sistem smart door lock, manajemen on-site 24 jam, serta captive market mahasiswa UNDIP dan Politeknik Negeri Semarang.',
    seoTitle: 'Investasi Cluster The Tjakra Mulawarman Semarang — Smart Kost Dekat UNDIP',
    seoDescription:
      'Miliki unit cluster kost & kavling investasi The Tjakra Mulawarman di Jl. Mulawarman Raya, Tembalang, Semarang. Cek siteplan kavling real-time, simulasi ROI, dan promo KPR.',
    address: 'Jl. Mulawarman Raya, Kel. Pedalangan / Kramas, Kec. Banyumanik – Tembalang, Kota Semarang, Jawa Tengah 50268',
    heroImage: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=2400&auto=format&fit=crop',
    priceRangeLabel: 'Mulai Rp2,4 Miliar',
    minPrice: 2_400_000_000,
    maxPrice: 3_500_000_000,
    defaultRooms: 12,
    highlights: [
      '±6 menit ke gerbang utama UNDIP Tembalang',
      'Smart Door Lock & monitoring listrik terintegrasi',
      'Kawasan dataran tinggi bebas banjir Semarang',
      'Dikelola tim manajemen kos profesional on-site',
    ],
    access: ACCESS_POINTS,
  },
  {
    slug: 'kost-residence',
    name: 'The Tjakra Kost Residence',
    tagline: 'Cluster Investasi Kos 12 & 20 Kamar All-In',
    badge: 'Best Seller Investor · Passive Income',
    heroTitle: 'The Tjakra Kost Residence — Cluster Kos 12 & 20 Kamar Siap Kelola',
    heroSubtitle:
      'Paket investasi rumah kost full furnish dengan promo hemat hingga Rp400 juta, skema KPR DP 20%, dan pengelolaan menyeluruh.',
    description:
      'Dirancang khusus bagi investor properti yang menginginkan arus kas pasif stabil di kawasan pendidikan Tembalang. Tersedia unit kavling 12 dan 20 kamar lengkap dengan legalitas SHM/AJB dan tim operasional berpengalaman.',
    seoTitle: 'Investasi The Tjakra Kost Residence Tembalang — Paket 12 & 20 Kamar All-In',
    seoDescription:
      'Penjualan unit cluster The Tjakra Kost Residence (12 & 20 kamar) di Tembalang, Semarang. Cek ketersediaan kavling di siteplan interaktif, simulasi ROI, dan jadwalkan survei.',
    address: 'The Tjakra Rumah Kost Eksklusif, Jl. Mulawarman Raya, Tembalang – Banyumanik, Kota Semarang',
    heroImage: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=2400&auto=format&fit=crop',
    priceRangeLabel: 'Rp2,4 M – Rp3,5 M',
    minPrice: 2_400_000_000,
    maxPrice: 3_500_000_000,
    defaultRooms: 20,
    highlights: [
      'Paket 12 & 20 kamar full furnish siap beroperasi',
      'Potensi net yield kompetitif dengan okupansi rata-rata >85%',
      'Skema pembayaran fleksibel: Cash Keras, Bertahap, dan KPR DP 20%',
      'Jaminan legalitas SHM/AJB & serah terima transparan',
    ],
    access: ACCESS_POINTS,
  },
  {
    slug: 'town-house',
    name: 'The Tjakra Town House',
    tagline: 'Hunian Mezzanine & Town House Modern Tembalang',
    badge: 'Cluster Eksklusif · Town House & Studio',
    heroTitle: 'The Tjakra Town House — Hunian & Investasi Mezzanine Modern di Tembalang',
    heroSubtitle:
      'Konsep hunian dua lantai bernuansa privat untuk keluarga muda, dosen, maupun investasi unit sewa kelas eksekutif.',
    description:
      'The Tjakra Town House menawarkan unit hunian bergaya arsitektur tropis modern dan kamar mezzanine studio dengan sirkulasi udara silang, area parkir luas, serta akses langsung ke Tol Tembalang dan UNDIP.',
    seoTitle: 'The Tjakra Town House Tembalang Semarang — Hunian & Investasi Eksklusif',
    seoDescription:
      'Jelajahi unit cluster The Tjakra Town House di Tembalang–Banyumanik, Semarang. Lihat siteplan blok tersedia, simulasi ROI sewa eksekutif, dan request brosur resmi.',
    address: 'The Tjakra Town House, Tembalang – Banyumanik, Kota Semarang',
    heroImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=2400&auto=format&fit=crop',
    priceRangeLabel: 'Mulai Rp1,95 Miliar',
    minPrice: 1_950_000_000,
    maxPrice: 2_850_000_000,
    defaultRooms: 10,
    highlights: [
      'Desain mezzanine modern dengan area kerja & istirahat terpisah',
      'Target pasar dosen, peneliti, dan eksekutif muda Semarang',
      'Akses ±5 menit ke Gerbang Tol Tembalang',
      'Keamanan gate terpadu & CCTV kawasan 24 jam',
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
