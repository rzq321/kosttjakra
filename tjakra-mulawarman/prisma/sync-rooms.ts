import { PrismaClient } from '@prisma/client';
import { reconcileInternalRooms } from '../src/lib/roomSync';

const prisma = new PrismaClient();

async function main() {
  const result = await reconcileInternalRooms(prisma as any);
  if (!result.property) {
    console.log('Properti internal The Tjakra Mulawarman tidak ditemukan — tidak ada yang disinkronkan.');
    return;
  }
  console.log(`Sinkronisasi selesai: ${result.synced} kamar Room -> KostRoom pada ${result.property}.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
