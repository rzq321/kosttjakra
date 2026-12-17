-- Sinkronisasi detail kamar Room -> KostRoom (tampil di halaman /sewa):
-- tipe kamar, lantai, dan deskripsi kini tersimpan sama seperti di katalog beranda.
ALTER TABLE "KostRoom" ADD COLUMN "roomType" TEXT;
ALTER TABLE "KostRoom" ADD COLUMN "floor" INTEGER;
ALTER TABLE "KostRoom" ADD COLUMN "description" TEXT;
