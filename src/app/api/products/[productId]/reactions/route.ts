import { createHash, randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { checkRateLimit } from "@/lib/security/rate-limit";

const COOKIE = "kpink_reaction_visitor";
const schema = z.object({ reaction: z.enum(["like", "love", "wow"]) });
const zero = { likeCount: 0, loveCount: 0, wowCount: 0 };
type Counts = typeof zero;
function hash(value: string) { return createHash("sha256").update(value).digest("hex"); }
async function publicProduct(productId: string) {
  return prisma.product.findFirst({ where: { id: productId, status: { in: ["PUBLISHED", "MADE_TO_ORDER"] } }, select: { id: true } });
}
async function counts(productId: string): Promise<Counts> {
  const rows = await prisma.$queryRaw<Counts[]>`SELECT "likeCount", "loveCount", "wowCount" FROM "public"."ProductReactionCount" WHERE "productId" = ${productId} LIMIT 1`;
  return rows[0] ?? zero;
}
function setVisitorCookie(response: NextResponse, visitor: string, fresh: boolean) {
  if (fresh) response.cookies.set(COOKIE, visitor, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 });
  return response;
}

export async function GET(_request: Request, context: { params: Promise<{ productId: string }> }) {
  const { productId } = await context.params;
  try {
    if (!await publicProduct(productId)) return NextResponse.json({ error: "Product not found" }, { status: 404 });
    const jar = await cookies();
    const visitor = jar.get(COOKIE)?.value ?? randomUUID();
    const rows = jar.get(COOKIE)?.value
      ? await prisma.$queryRaw<Array<{ reaction: string }>>`SELECT "reaction" FROM "public"."ProductReactionVote" WHERE "productId" = ${productId} AND "voterHash" = ${hash(visitor)} LIMIT 1`
      : [];
    return setVisitorCookie(NextResponse.json({ ...await counts(productId), selectedReaction: rows[0]?.reaction ?? null }), visitor, !jar.has(COOKIE));
  } catch { return NextResponse.json({ ...zero, selectedReaction: null }); }
}

export async function POST(request: Request, context: { params: Promise<{ productId: string }> }) {
  const { productId } = await context.params;
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!checkRateLimit(`product-reaction:${ip}`, 20, 60_000).allowed) return NextResponse.json({ error: "Please wait before reacting again." }, { status: 429 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid reaction" }, { status: 400 });
  try {
    if (!await publicProduct(productId)) return NextResponse.json({ error: "Product not found" }, { status: 404 });
    const jar = await cookies();
    const visitor = jar.get(COOKIE)?.value ?? randomUUID();
    const voterHash = hash(visitor);
    const reaction = parsed.data.reaction;
    const change = await prisma.$transaction(async (tx) => {
      const rows = await tx.$queryRaw<Array<{ previousReaction: string | null; changedReaction: string | null }>>`
        WITH previous AS (
          SELECT "reaction" FROM "public"."ProductReactionVote" WHERE "productId" = ${productId} AND "voterHash" = ${voterHash} FOR UPDATE
        ), changed AS (
          INSERT INTO "public"."ProductReactionVote" ("id", "productId", "voterHash", "reaction", "createdAt", "updatedAt")
          VALUES (${randomUUID()}, ${productId}, ${voterHash}, ${reaction}, NOW(), NOW())
          ON CONFLICT ("productId", "voterHash") DO UPDATE SET "reaction" = EXCLUDED."reaction", "updatedAt" = NOW()
          WHERE "ProductReactionVote"."reaction" <> EXCLUDED."reaction"
          RETURNING "reaction"
        )
        SELECT (SELECT "reaction" FROM previous) AS "previousReaction", (SELECT "reaction" FROM changed) AS "changedReaction"
      `;
      const previous = rows[0]?.previousReaction;
      const changed = rows[0]?.changedReaction;
      if (changed) {
        const delta = (key: string) => Number(reaction === key) - Number(previous === key);
        await tx.$executeRaw`
          INSERT INTO "public"."ProductReactionCount" ("id", "productId", "likeCount", "loveCount", "wowCount", "updatedAt")
          VALUES (${randomUUID()}, ${productId}, ${delta("like")}, ${delta("love")}, ${delta("wow")}, NOW())
          ON CONFLICT ("productId") DO UPDATE SET
            "likeCount" = GREATEST(0, "ProductReactionCount"."likeCount" + ${delta("like")}),
            "loveCount" = GREATEST(0, "ProductReactionCount"."loveCount" + ${delta("love")}),
            "wowCount" = GREATEST(0, "ProductReactionCount"."wowCount" + ${delta("wow")}),
            "updatedAt" = NOW()
        `;
      }
      return changed ? reaction : previous ?? reaction;
    });
    return setVisitorCookie(NextResponse.json({ ...await counts(productId), selectedReaction: change }), visitor, !jar.has(COOKIE));
  } catch { return NextResponse.json({ error: "Could not save your reaction. Please try again." }, { status: 503 }); }
}
