CREATE TABLE "public"."ProductReactionVote" (
  "id" TEXT NOT NULL,
  "productId" TEXT NOT NULL,
  "voterHash" TEXT NOT NULL,
  "reaction" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "ProductReactionVote_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "ProductReactionVote_reaction_check" CHECK ("reaction" IN ('like', 'love', 'wow')),
  CONSTRAINT "ProductReactionVote_productId_fkey" FOREIGN KEY ("productId") REFERENCES "public"."Product"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "ProductReactionVote_productId_voterHash_key" ON "public"."ProductReactionVote"("productId", "voterHash");
