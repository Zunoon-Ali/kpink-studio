import { NextResponse } from "next/server";
import { clearSessionCookie, getCurrentSession } from "@/lib/auth/session";
import { recordAuditLog } from "@/lib/security/audit";

export async function POST(req: Request) {
  const session = await getCurrentSession();
  if (session) {
    await recordAuditLog({
      userId: session.userId,
      action: "ADMIN_LOGOUT",
      entity: "User",
      entityId: session.userId,
      ipAddress: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
    });
  }
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
