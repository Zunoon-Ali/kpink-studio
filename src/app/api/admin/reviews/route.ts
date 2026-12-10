import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

const roles = ["SUPER_ADMIN", "ADMIN", "CONTENT_MANAGER"] as const;
export async function GET() {
  try { await requireAdminSession([...roles]); const reviews = await prisma.review.findMany({ include: { product: { select: { title: true, slug: true } } }, orderBy: { createdAt: "desc" } }); return NextResponse.json(reviews); }
  catch (error) { const message = error instanceof Error ? error.message : "UNAUTHORIZED"; return NextResponse.json({ error: message }, { status: message === "FORBIDDEN" ? 403 : 401 }); }
}
export async function PATCH(req: Request) {
  try { await requireAdminSession([...roles]); const parsed = z.object({ id: z.string().min(1), isApproved: z.boolean() }).safeParse(await req.json()); if (!parsed.success) return NextResponse.json({ error: "Invalid review update." }, { status: 400 }); return NextResponse.json(await prisma.review.update({ where: { id: parsed.data.id }, data: { isApproved: parsed.data.isApproved } })); }
  catch (error) { const message = error instanceof Error ? error.message : "UNAUTHORIZED"; return NextResponse.json({ error: message }, { status: message === "FORBIDDEN" ? 403 : 401 }); }
}
export async function DELETE(req: Request) {
  try { await requireAdminSession([...roles]); const parsed = z.object({ id: z.string().min(1) }).safeParse(await req.json()); if (!parsed.success) return NextResponse.json({ error: "Invalid review." }, { status: 400 }); await prisma.review.delete({ where: { id: parsed.data.id } }); return NextResponse.json({ ok: true }); }
  catch (error) { const message = error instanceof Error ? error.message : "UNAUTHORIZED"; return NextResponse.json({ error: message }, { status: message === "FORBIDDEN" ? 403 : 401 }); }
}
