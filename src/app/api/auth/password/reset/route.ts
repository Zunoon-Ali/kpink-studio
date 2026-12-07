import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { hashPassword } from "@/lib/auth/session";
import { passwordFingerprint, verifyPasswordResetToken } from "@/lib/auth/password-reset";
import { isAllowedAdminEmail } from "@/lib/auth/admin-allowlist";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { recordAuditLog } from "@/lib/security/audit";

const resetSchema = z.object({ token: z.string().min(20).max(4096), password: z.string().min(12).max(128) });

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!checkRateLimit(`password-reset-complete:${ip}`, 10, 60 * 60_000).allowed) {
    return NextResponse.json({ error: "Please wait before trying again." }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const parsed = resetSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid reset link and a password of at least 12 characters." }, { status: 400 });

  try {
    const claims = await verifyPasswordResetToken(parsed.data.token);
    if (!claims || !isAllowedAdminEmail(claims.email)) return NextResponse.json({ error: "This reset link is invalid or expired. Request a new one." }, { status: 400 });

    const user = await prisma.user.findUnique({ where: { id: claims.userId } });
    if (!user || !user.isActive || user.email !== claims.email || passwordFingerprint(user.passwordHash) !== claims.passwordFingerprint) {
      return NextResponse.json({ error: "This reset link is invalid or expired. Request a new one." }, { status: 400 });
    }

    const update = await prisma.user.updateMany({
      where: { id: user.id, passwordHash: user.passwordHash, isActive: true },
      data: { passwordHash: await hashPassword(parsed.data.password), failedLogins: 0, lockedUntil: null },
    });
    if (update.count !== 1) return NextResponse.json({ error: "This reset link is invalid or expired. Request a new one." }, { status: 400 });
    await recordAuditLog({ userId: user.id, action: "ADMIN_PASSWORD_RESET", entity: "User", entityId: user.id, ipAddress: ip, details: { method: "email-reset-link" } });
    return NextResponse.json({ ok: true, message: "Password updated. Sign in and complete email verification." });
  } catch {
    return NextResponse.json({ error: "This reset link is invalid or expired. Request a new one." }, { status: 400 });
  }
}
