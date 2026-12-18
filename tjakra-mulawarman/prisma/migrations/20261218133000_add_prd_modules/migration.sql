-- Penambahan skema PRD Website The Tjakra (non-destruktif / additive)
CREATE TYPE "ClusterUnitStatus" AS ENUM ('AVAILABLE', 'BOOKED', 'SOLD');
CREATE TYPE "MitraApprovalStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

ALTER TABLE "KostProperty" ADD COLUMN IF NOT EXISTS "approvalStatus" "MitraApprovalStatus" NOT NULL DEFAULT 'APPROVED';

CREATE TABLE IF NOT EXISTS "ClusterUnit" (
    "id" TEXT NOT NULL,
    "clusterSlug" TEXT NOT NULL,
    "unitCode" TEXT NOT NULL,
    "block" TEXT NOT NULL,
    "typeName" TEXT NOT NULL,
    "totalRooms" INTEGER NOT NULL DEFAULT 12,
    "landArea" INTEGER,
    "buildingArea" INTEGER,
    "price" BIGINT,
    "status" "ClusterUnitStatus" NOT NULL DEFAULT 'AVAILABLE',
    "gridRow" INTEGER NOT NULL DEFAULT 1,
    "gridCol" INTEGER NOT NULL DEFAULT 1,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ClusterUnit_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "ClusterUnit_clusterSlug_unitCode_key" ON "ClusterUnit"("clusterSlug", "unitCode");

CREATE TABLE IF NOT EXISTS "MonthlyPromo" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "subtitle" TEXT,
    "badgeText" TEXT,
    "imageUrl" TEXT,
    "clusterSlug" TEXT,
    "ctaLabel" TEXT,
    "ctaUrl" TEXT,
    "startDate" DATE NOT NULL,
    "endDate" DATE NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MonthlyPromo_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "Article" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "excerpt" TEXT,
    "content_md" TEXT NOT NULL,
    "thumbnail_url" TEXT,
    "category" TEXT NOT NULL DEFAULT 'Edukasi Investasi',
    "seo_title" TEXT,
    "seo_desc" TEXT,
    "is_published" BOOLEAN NOT NULL DEFAULT true,
    "published_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Article_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "Article_slug_key" ON "Article"("slug");
