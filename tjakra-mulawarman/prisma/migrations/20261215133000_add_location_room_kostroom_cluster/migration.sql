-- Lokasi yang dapat diinput admin untuk kamar (Room & KostRoom sinkron) dan paket cluster.
-- Kamar: tampil di kartu katalog beranda & modal detail bila diisi; kosong memakai label cluster bawaan.
-- Cluster: tampil di showcase /investasi bila diisi; kosong memakai alamat cluster bawaan.
ALTER TABLE "Room" ADD COLUMN "location" TEXT;
ALTER TABLE "KostRoom" ADD COLUMN "location" TEXT;
ALTER TABLE "ClusterPackage" ADD COLUMN "location" TEXT;
