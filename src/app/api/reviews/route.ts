import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { recordAuditLog } from "@/lib/security/audit";

const schema = z.object({ productId: z.string().min(1), customerName: z.string().trim().min(2).max(80), rating: z.number().int().min(1).max(5), comment: z.string().trim().min(8).max(1500) });

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!checkRateLimit(`review:${ip}`, 5, 60_000).allowed) return NextResponse.json({ error: "Please wait before submitting another review." }, { status: 429 });
  try {
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid review." }, { status: 400 });
    const product = await prisma.product.findFirst({ where: { id: parsed.data.productId, status: { in: ["PUBLISHED", "MADE_TO_ORDER"] } }, select: { id: true } });
    if (!product) return NextResponse.json({ error: "Product not found." }, { status: 404 });
    await prisma.review.create({ data: { ...parsed.data, isApproved: false } });
    await recordAuditLog({ action: "NEW_PRODUCT_REVIEW", entity: "Review", entityId: parsed.data.productId, details: { productId: parsed.data.productId, rating: parsed.data.rating } });
    return NextResponse.json({ ok: true, message: "Thank you. Your review is waiting for approval." }, { status: 201 });
  } catch { return NextResponse.json({ error: "Could not submit review. Please try again." }, { status: 500 }); }
}
