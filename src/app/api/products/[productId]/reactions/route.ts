import { NextResponse } from "next/server";
import { z } from "zod";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/db/prisma";
import { checkRateLimit } from "@/lib/security/rate-limit";

const reactionSchema = z.object({ reaction: z.enum(["like", "love", "wow"]) });
const zeroCounts = { likeCount: 0, loveCount: 0, wowCount: 0 };

async function getPublicProduct(productId: string) {
  return prisma.product.findFirst({ where: { id: productId, status: { in: ["PUBLISHED", "MADE_TO_ORDER"] } }, select: { id: true } });
}

export async function GET(_request: Request, context: { params: Promise<{ productId: string }> }) {
  const { productId } = await context.params;
  try {
    if (!await getPublicProduct(productId)) return NextResponse.json({ error: "Product not found" }, { status: 404 });
    const rows = await prisma.$queryRaw<Array<typeof zeroCounts>>`SELECT "likeCount", "loveCount", "wowCount" FROM "public"."ProductReactionCount" WHERE "productId" = ${productId} LIMIT 1`;
    return NextResponse.json(rows[0] ?? zeroCounts);
  } catch {
    return NextResponse.json(zeroCounts);
  }
}

export async function POST(request: Request, context: { params: Promise<{ productId: string }> }) {
  const { productId } = await context.params;
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!checkRateLimit(`product-reaction:${ip}`, 40, 60_000).allowed) return NextResponse.json({ error: "Rate limited" }, { status: 429 });
  const parsed = reactionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid reaction" }, { status: 400 });
  try {
    if (!await getPublicProduct(productId)) return NextResponse.json({ error: "Product not found" }, { status: 404 });
    const values = { like: [1, 0, 0], love: [0, 1, 0], wow: [0, 0, 1] }[parsed.data.reaction];
    await prisma.$executeRaw`
      INSERT INTO "public"."ProductReactionCount" ("id", "productId", "likeCount", "loveCount", "wowCount", "updatedAt")
      VALUES (${randomUUID()}, ${productId}, ${values[0]}, ${values[1]}, ${values[2]}, NOW())
      ON CONFLICT ("productId") DO UPDATE SET
        "likeCount" = "ProductReactionCount"."likeCount" + ${values[0]},
        "loveCount" = "ProductReactionCount"."loveCount" + ${values[1]},
        "wowCount" = "ProductReactionCount"."wowCount" + ${values[2]},
        "updatedAt" = NOW()
    `;
    const rows = await prisma.$queryRaw<Array<typeof zeroCounts>>`SELECT "likeCount", "loveCount", "wowCount" FROM "public"."ProductReactionCount" WHERE "productId" = ${productId} LIMIT 1`;
    return NextResponse.json(rows[0] ?? zeroCounts);
  } catch {
    return NextResponse.json({ error: "Could not record reaction" }, { status: 503 });
  }
}
