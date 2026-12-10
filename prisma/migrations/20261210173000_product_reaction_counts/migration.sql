CREATE TABLE "public"."ProductReactionCount" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "likeCount" INTEGER NOT NULL DEFAULT 0,
    "loveCount" INTEGER NOT NULL DEFAULT 0,
    "wowCount" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductReactionCount_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ProductReactionCount_productId_key" ON "public"."ProductReactionCount"("productId");

ALTER TABLE "public"."ProductReactionCount"
ADD CONSTRAINT "ProductReactionCount_productId_fkey"
FOREIGN KEY ("productId") REFERENCES "public"."Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
