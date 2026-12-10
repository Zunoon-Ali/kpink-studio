/*
  Warnings:

*/
-- AlterTable
ALTER TABLE "public"."Product" ADD COLUMN     "additionalCost" DECIMAL(10,2),
ADD COLUMN     "boxingCost" DECIMAL(10,2),
ADD COLUMN     "crafterCost" DECIMAL(10,2),
ADD COLUMN     "labourCost" DECIMAL(10,2),
ADD COLUMN     "materialCost" DECIMAL(10,2),
ADD COLUMN     "packagingCost" DECIMAL(10,2),
ADD COLUMN     "wrappingCost" DECIMAL(10,2);

-- AlterTable
ALTER TABLE "public"."SiteSettings" ADD COLUMN     "goldColor" TEXT NOT NULL DEFAULT '#C9A24B',
ADD COLUMN     "seoDescription" TEXT,
ADD COLUMN     "seoImageUrl" TEXT,
ADD COLUMN     "seoTitle" TEXT,
ADD COLUMN     "homepageSeededAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "public"."Testimonial" ADD COLUMN     "isPublished" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "rating" INTEGER NOT NULL DEFAULT 5,
ADD COLUMN     "sortOrder" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateTable
CREATE TABLE "public"."ProcessStep" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProcessStep_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."PopupCampaign" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "imageUrl" TEXT,
    "ctaLabel" TEXT,
    "ctaHref" TEXT,
    "couponCode" TEXT,
    "delaySeconds" INTEGER NOT NULL DEFAULT 30,
    "frequencyDays" INTEGER NOT NULL DEFAULT 7,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "startsAt" TIMESTAMP(3),
    "endsAt" TIMESTAMP(3),
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PopupCampaign_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Brand" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "logoUrl" TEXT,
    "bannerUrl" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "seoTitle" TEXT,
    "seoDesc" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Brand_pkey" PRIMARY KEY ("id")
);

-- AlterTable
ALTER TABLE "public"."Product" ADD COLUMN "brandId" TEXT;

-- AlterTable
ALTER TABLE "public"."ProductImage"
ADD COLUMN "brightness" INTEGER NOT NULL DEFAULT 100,
ADD COLUMN "contrast" INTEGER NOT NULL DEFAULT 100,
ADD COLUMN "saturation" INTEGER NOT NULL DEFAULT 100;

-- CreateIndex
CREATE UNIQUE INDEX "Brand_slug_key" ON "public"."Brand"("slug");
CREATE INDEX "Product_brandId_idx" ON "public"."Product"("brandId");

-- AddForeignKey
ALTER TABLE "public"."Product" ADD CONSTRAINT "Product_brandId_fkey"
FOREIGN KEY ("brandId") REFERENCES "public"."Brand"("id") ON DELETE SET NULL ON UPDATE CASCADE;
