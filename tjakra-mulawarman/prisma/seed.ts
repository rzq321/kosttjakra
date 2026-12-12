import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Memulai seeding database Tjakra Mulawarman...');

  const hashedPassword = await bcrypt.hash('TjakraSemarang2026!', 10);
  await prisma.user.upsert({
    where: { email: 'admin@tjakramulawarman.id' },
    update: {},
    create: {
      email: 'admin@tjakramulawarman.id',
      name: 'Kepala Pengelola Tjakra',
      password: hashedPassword,
      role: 'SUPERADMIN',
    },
  });

  const roomsData = [
    {
      roomNumber: 'A-101',
      floor: 1,
      type: 'Executive Suite',
      sizeSqm: 20,
      priceMonthly: 2200000,
      priceYearly: 24200000,
      description: 'Kamar lantai dasar dengan akses taman dalam dan pencahayaan alami maksimal.',
      facilities: ['AC Inverter 1 PK', 'Smart Door Lock', 'Water Heater', 'WiFi 6 Dedicated', 'Smart TV 32"', 'Kamar Mandi Dalam'],
      status: 'AVAILABLE' as const,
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
      status: 'OCCUPIED' as const,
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
      status: 'AVAILABLE' as const,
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
      status: 'AVAILABLE' as const,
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
      status: 'AVAILABLE' as const,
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
      status: 'MAINTENANCE' as const,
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
        status: 'CHECKED_IN',
      },
    });
  }

  console.log('Seeding selesai! Admin: admin@tjakramulawarman.id | Pass: TjakraSemarang2026!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
