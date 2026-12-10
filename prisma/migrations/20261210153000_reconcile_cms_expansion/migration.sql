-- Reconcile CMS objects that were absent even though the earlier expansion
-- migration was recorded as applied. Every operation is additive and guarded.
ALTER TABLE "public"."Product"
  ADD COLUMN IF NOT EXISTS "additionalCost" DECIMAL(10,2),
  ADD COLUMN IF NOT EXISTS "boxingCost" DECIMAL(10,2),
  ADD COLUMN IF NOT EXISTS "crafterCost" DECIMAL(10,2),
  ADD COLUMN IF NOT EXISTS "labourCost" DECIMAL(10,2),
  ADD COLUMN IF NOT EXISTS "materialCost" DECIMAL(10,2),
  ADD COLUMN IF NOT EXISTS "packagingCost" DECIMAL(10,2),
  ADD COLUMN IF NOT EXISTS "wrappingCost" DECIMAL(10,2),
  ADD COLUMN IF NOT EXISTS "brandId" TEXT;

ALTER TABLE "public"."SiteSettings"
  ADD COLUMN IF NOT EXISTS "goldColor" TEXT NOT NULL DEFAULT '#C9A24B',
  ADD COLUMN IF NOT EXISTS "seoDescription" TEXT,
  ADD COLUMN IF NOT EXISTS "seoImageUrl" TEXT,
  ADD COLUMN IF NOT EXISTS "seoTitle" TEXT,
  ADD COLUMN IF NOT EXISTS "homepageSeededAt" TIMESTAMP(3);

ALTER TABLE "public"."Testimonial"
  ADD COLUMN IF NOT EXISTS "isPublished" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "rating" INTEGER NOT NULL DEFAULT 5,
  ADD COLUMN IF NOT EXISTS "sortOrder" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

CREATE TABLE IF NOT EXISTS "public"."ProcessStep" (
  "id" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "ProcessStep_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "public"."PopupCampaign" (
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

CREATE TABLE IF NOT EXISTS "public"."Brand" (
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

ALTER TABLE "public"."ProductImage"
  ADD COLUMN IF NOT EXISTS "brightness" INTEGER NOT NULL DEFAULT 100,
  ADD COLUMN IF NOT EXISTS "contrast" INTEGER NOT NULL DEFAULT 100,
  ADD COLUMN IF NOT EXISTS "saturation" INTEGER NOT NULL DEFAULT 100;

CREATE UNIQUE INDEX IF NOT EXISTS "Brand_slug_key" ON "public"."Brand"("slug");
CREATE INDEX IF NOT EXISTS "Product_brandId_idx" ON "public"."Product"("brandId");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'Product_brandId_fkey'
      AND conrelid = 'public."Product"'::regclass
  ) THEN
    ALTER TABLE "public"."Product"
      ADD CONSTRAINT "Product_brandId_fkey"
      FOREIGN KEY ("brandId") REFERENCES "public"."Brand"("id")
      ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;
