import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { recordAuditLog } from "@/lib/security/audit";

const roles = ["SUPER_ADMIN", "ADMIN", "CONTENT_MANAGER"] as const;
const reviewFields = z.object({
  productId: z.string().min(1), customerName: z.string().trim().min(2).max(80),
  rating: z.number().int().min(1).max(5), comment: z.string().trim().min(5).max(1500), isApproved: z.boolean().default(false),
});
export async function GET(request: Request) {
  try {
    await requireAdminSession([...roles]);
    const reviews = await prisma.review.findMany({ include: { product: { select: { id: true, title: true, slug: true } } }, orderBy: { createdAt: "desc" } });
    if (new URL(request.url).searchParams.get("includeProducts") === "1") {
      const products = await prisma.product.findMany({ where: { status: { in: ["PUBLISHED", "MADE_TO_ORDER"] } }, select: { id: true, title: true, slug: true }, orderBy: { title: "asc" } });
      return NextResponse.json({ reviews, products });
    }
    return NextResponse.json(reviews);
  } catch (error) { const message = error instanceof Error ? error.message : "UNAUTHORIZED"; return NextResponse.json({ error: message }, { status: message === "FORBIDDEN" ? 403 : 401 }); }
}
export async function POST(request: Request) {
  try {
    const session = await requireAdminSession([...roles]);
    const parsed = reviewFields.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Check the product, customer, rating and review text." }, { status: 400 });
    const review = await prisma.review.create({ data: parsed.data });
    await recordAuditLog({ userId: session.userId, action: "CREATE_PRODUCT_REVIEW", entity: "Review", entityId: review.id, details: { productId: review.productId, isApproved: review.isApproved } });
    return NextResponse.json(review, { status: 201 });
  } catch (error) { const message = error instanceof Error ? error.message : "UNAUTHORIZED"; return NextResponse.json({ error: message }, { status: message === "FORBIDDEN" ? 403 : 401 }); }
}
export async function PATCH(request: Request) {
  try {
    const session = await requireAdminSession([...roles]);
    const bodySchema = z.object({ id: z.string().min(1), ...reviewFields.partial().shape });
    const parsed = bodySchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid review update." }, { status: 400 });
    const { id, ...data } = parsed.data;
    const updated = await prisma.review.update({ where: { id }, data });
    await recordAuditLog({ userId: session.userId, action: "UPDATE_PRODUCT_REVIEW", entity: "Review", entityId: id, details: { isApproved: updated.isApproved } });
    return NextResponse.json(updated);
  } catch (error) { const message = error instanceof Error ? error.message : "UNAUTHORIZED"; return NextResponse.json({ error: message }, { status: message === "FORBIDDEN" ? 403 : 401 }); }
}
export async function DELETE(request: Request) {
  try {
    const session = await requireAdminSession([...roles]);
    const parsed = z.object({ id: z.string().min(1) }).safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid review." }, { status: 400 });
    await prisma.review.delete({ where: { id: parsed.data.id } });
    await recordAuditLog({ userId: session.userId, action: "DELETE_PRODUCT_REVIEW", entity: "Review", entityId: parsed.data.id });
    return NextResponse.json({ ok: true });
  } catch (error) { const message = error instanceof Error ? error.message : "UNAUTHORIZED"; return NextResponse.json({ error: message }, { status: message === "FORBIDDEN" ? 403 : 401 }); }
}
