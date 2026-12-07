import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/session";
import { couponInputSchema } from "@/lib/validation/schemas";
import { prisma } from "@/lib/db/prisma";
import { recordAuditLog } from "@/lib/security/audit";

export async function GET() {
  try {
    await requireAdminSession(["SUPER_ADMIN", "ADMIN"]);
    const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });
    return NextResponse.json(coupons);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "UNAUTHORIZED";
    return NextResponse.json({ error: msg }, { status: msg === "FORBIDDEN" ? 403 : 401 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireAdminSession(["SUPER_ADMIN", "ADMIN"]);
    const body = await req.json();
    const parsed = couponInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid coupon" },
        { status: 400 }
      );
    }
    const coupon = await prisma.coupon.create({ data: parsed.data });
    await recordAuditLog({
      userId: session.userId,
      action: "CREATE_COUPON",
      entity: "Coupon",
      entityId: coupon.id,
      details: { code: coupon.code },
    });
    return NextResponse.json(coupon, { status: 201 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Error";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
