const ACCESS_POINTS = [
  { name: 'Universitas Diponegoro (UNDIP)', desc: '2,4 km via Jl. Mulawarman Raya – Jl. Prof. Soedarto', minutes: '±6', unit: 'menit' },
  { name: 'Politeknik Negeri Semarang (Polines)', desc: '2,8 km akses langsung tanpa putar balik jauh', minutes: '±7', unit: 'menit' },
  { name: 'RS Nasional Diponegoro (RSND)', desc: '3,1 km layanan kesehatan & UGD 24 jam', minutes: '±8', unit: 'menit' },
  { name: 'Gerbang Tol Tembalang', desc: '2,0 km menuju Simpang Lima / Bandara A. Yani (±20 menit)', minutes: '±5', unit: 'menit' },
];

export const CLUSTERS = [
  {
    name: 'The Tjakra Mulawarman',
    address: 'Jl. Mulawarman Raya, Kel. Pedalangan / Kramas, Kec. Banyumanik – Tembalang, Kota Semarang, Jawa Tengah 50268',
    access: ACCESS_POINTS,
  },
  {
    name: 'The Tjakra Kost Residence',
    address: 'The Tjakra Rumah Kost Eksklusif, Jl. Mulawarman Raya, Tembalang – Banyumanik, Kota Semarang',
    access: ACCESS_POINTS,
  },
  {
    name: 'The Tjakra Town House',
    address: 'The Tjakra Town House, Tembalang – Banyumanik, Kota Semarang',
    access: ACCESS_POINTS,
  },
];

const TYPE_TO_CLUSTER: Record<string, string> = {
  'Executive Suite': 'The Tjakra Kost Residence',
  'Mezzanine Studio': 'The Tjakra Town House',
  'Deluxe Compact': 'The Tjakra Mulawarman',
};

export const clusterOfRoom = (room: { type: string }) => {
  return TYPE_TO_CLUSTER[room.type] ?? CLUSTERS[0].name;
};
