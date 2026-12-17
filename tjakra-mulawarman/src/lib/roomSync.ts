import { prisma } from './prisma';

// Kamar fisik yang sama dipasarkan di dua tempat:
// - katalog `Room` di halaman utama `/` (panel "Kamar")
// - `KostRoom` pada properti internal The Tjakra Mulawarman di `/sewa` (panel "Marketplace")
// Helper ini menjaga keduanya tetap sinkron (status, harga, fasilitas, foto, nama kamar)
// setiap kali salah satu sisi berubah. Properti non-internal tidak punya pasangan `Room`, jadi diabaikan.

export const INTERNAL_MULAWARMAN_SLUG = 'the-tjakra-mulawarman';

type Db = typeof prisma;

interface RoomLike {
  roomNumber: string;
  status: string;
  priceMonthly: number;
  priceYearly: number;
  sizeSqm: number;
  facilities: string[];
  images: string[];
  imageUrl?: string | null;
  type?: string | null;
  floor?: number | null;
  description?: string | null;
  location?: string | null;
}

export async function syncRoomToKostRoom(db: Db, prevRoomNumber: string, room: RoomLike) {
  const property = await db.kostProperty.findUnique({ where: { slug: INTERNAL_MULAWARMAN_SLUG } });
  if (!property) return;

  const data = {
    priceMonthly: room.priceMonthly,
    priceYearly: room.priceYearly,
    roomSize: `${room.sizeSqm} m²`,
    roomType: room.type ?? null,
    floor: room.floor ?? null,
    description: room.description ?? null,
    location: room.location ?? null,
    roomFacilities: room.facilities,
    availabilityStatus: room.status as any,
    images: room.images && room.images.length > 0 ? room.images : room.imageUrl ? [room.imageUrl] : [],
  };

  const byPrev = prevRoomNumber
    ? await db.kostRoom.findUnique({
        where: { propertyId_roomNameOrNumber: { propertyId: property.id, roomNameOrNumber: prevRoomNumber } },
      })
    : null;
  if (byPrev) {
    await db.kostRoom.update({
      where: { id: byPrev.id },
      data: { ...data, roomNameOrNumber: room.roomNumber },
    });
    return;
  }

  const byNew = await db.kostRoom.findUnique({
    where: { propertyId_roomNameOrNumber: { propertyId: property.id, roomNameOrNumber: room.roomNumber } },
  });
  if (byNew) {
    await db.kostRoom.update({ where: { id: byNew.id }, data });
    return;
  }

  await db.kostRoom.create({
    data: { propertyId: property.id, roomNameOrNumber: room.roomNumber, ...data },
  });
}

export async function syncKostRoomStatusToRoom(
  db: Db,
  property: { slug: string } | null | undefined,
  roomNameOrNumber: string,
  status: string
) {
  if (!property || property.slug !== INTERNAL_MULAWARMAN_SLUG) return;
  await db.room.updateMany({
    where: { roomNumber: roomNameOrNumber },
    data: { status: status as any },
  });
}

// Rekonsiliasi penuh: `Room` menjadi sumber kebenaran untuk kamar internal Mulawarman.
export async function reconcileInternalRooms(db: Db = prisma) {
  const property = await db.kostProperty.findUnique({ where: { slug: INTERNAL_MULAWARMAN_SLUG } });
  if (!property) return { synced: 0, property: null as string | null };

  const rooms = await db.room.findMany({ orderBy: { roomNumber: 'asc' } });
  for (const room of rooms) {
    await syncRoomToKostRoom(db, room.roomNumber, room);
  }
  return { synced: rooms.length, property: property.name as string | null };
}
