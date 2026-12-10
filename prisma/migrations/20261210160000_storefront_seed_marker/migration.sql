ALTER TABLE "public"."SiteSettings"
  ADD COLUMN IF NOT EXISTS "storefrontSeededAt" TIMESTAMP(3);
