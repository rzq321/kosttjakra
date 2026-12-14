-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('CASH_KERAS', 'CASH_BERTAHAP', 'KPR');

-- CreateEnum
CREATE TYPE "LeadStatus" AS ENUM ('NEW', 'CONTACTED', 'SURVEY_SCHEDULED', 'NEGOTIATION', 'CLOSED', 'LOST');

-- CreateEnum
CREATE TYPE "SourceType" AS ENUM ('INTERNAL_TJAKRA', 'PARTNER_MITRA');

-- CreateEnum
CREATE TYPE "KostCategory" AS ENUM ('PUTRA', 'PUTRI', 'CAMPUR');

-- CreateEnum
CREATE TYPE "TenantOccupation" AS ENUM ('MAHASISWA', 'KARYAWAN');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "Role" ADD VALUE 'SALES_INVESTOR';
ALTER TYPE "Role" ADD VALUE 'ADMIN_KOST';
ALTER TYPE "Role" ADD VALUE 'OWNER_MITRA';
ALTER TYPE "Role" ADD VALUE 'TENANT';

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "phone" TEXT;

-- CreateTable
CREATE TABLE "ClusterPackage" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "totalRooms" INTEGER NOT NULL,
    "basePrice" BIGINT NOT NULL,
    "discountAmount" BIGINT NOT NULL DEFAULT 0,
    "finalPrice" BIGINT NOT NULL,
    "dpPercentage" DECIMAL(5,2) NOT NULL DEFAULT 20,
    "promoBadge" TEXT,
    "description" TEXT,
    "facilities" TEXT[],
    "images" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ClusterPackage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InvestorLead" (
    "id" TEXT NOT NULL,
    "clusterPackageId" TEXT,
    "fullName" TEXT NOT NULL,
    "whatsappNumber" TEXT NOT NULL,
    "email" TEXT,
    "paymentMethod" "PaymentMethod" NOT NULL DEFAULT 'KPR',
    "surveyDate" DATE,
    "leadStatus" "LeadStatus" NOT NULL DEFAULT 'NEW',
    "source" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "InvestorLead_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KostProperty" (
    "id" TEXT NOT NULL,
    "ownerId" TEXT,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "sourceType" "SourceType" NOT NULL,
    "kostCategory" "KostCategory" NOT NULL DEFAULT 'CAMPUR',
    "description" TEXT,
    "address" TEXT,
    "district" TEXT NOT NULL DEFAULT 'Tembalang',
    "distanceToCampusKm" DECIMAL(4,2),
    "latitude" DECIMAL(9,6),
    "longitude" DECIMAL(9,6),
    "generalFacilities" TEXT[],
    "rules" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "commissionNotes" TEXT,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "KostProperty_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KostRoom" (
    "id" TEXT NOT NULL,
    "propertyId" TEXT NOT NULL,
    "roomNameOrNumber" TEXT NOT NULL,
    "priceMonthly" INTEGER NOT NULL,
    "priceYearly" INTEGER,
    "roomSize" TEXT,
    "roomFacilities" TEXT[],
    "availabilityStatus" "RoomStatus" NOT NULL DEFAULT 'AVAILABLE',
    "images" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "KostRoom_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RoomBooking" (
    "id" TEXT NOT NULL,
    "bookingCode" TEXT NOT NULL,
    "roomId" TEXT NOT NULL,
    "tenantName" TEXT NOT NULL,
    "tenantWhatsapp" TEXT NOT NULL,
    "tenantOccupation" "TenantOccupation" NOT NULL DEFAULT 'MAHASISWA',
    "institutionOrCompany" TEXT,
    "checkInDate" DATE NOT NULL,
    "durationMonths" INTEGER NOT NULL,
    "totalAmount" BIGINT NOT NULL,
    "bookingStatus" "BookingStatus" NOT NULL DEFAULT 'PENDING',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RoomBooking_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ClusterPackage_slug_key" ON "ClusterPackage"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "KostProperty_slug_key" ON "KostProperty"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "KostRoom_propertyId_roomNameOrNumber_key" ON "KostRoom"("propertyId", "roomNameOrNumber");

-- CreateIndex
CREATE UNIQUE INDEX "RoomBooking_bookingCode_key" ON "RoomBooking"("bookingCode");

-- AddForeignKey
ALTER TABLE "InvestorLead" ADD CONSTRAINT "InvestorLead_clusterPackageId_fkey" FOREIGN KEY ("clusterPackageId") REFERENCES "ClusterPackage"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KostProperty" ADD CONSTRAINT "KostProperty_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KostRoom" ADD CONSTRAINT "KostRoom_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "KostProperty"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RoomBooking" ADD CONSTRAINT "RoomBooking_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "KostRoom"("id") ON DELETE CASCADE ON UPDATE CASCADE;

