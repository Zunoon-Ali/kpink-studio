import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { loginSchema } from "@/lib/validation/schemas";
import { verifyPassword } from "@/lib/auth/session";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { isAllowedAdminEmail } from "@/lib/auth/admin-allowlist";
import { issueEmailMfa, setMfaCookie } from "@/lib/auth/email-mfa";
import { recordAuditLog } from "@/lib/security/audit";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!checkRateLimit(`login:${ip}`, 10, 60_000).allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait a minute." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Valid email and password are required" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    if (!isAllowedAdminEmail(email)) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || !user.isActive) {
      await recordAuditLog({ action: "ADMIN_LOGIN_FAILED", entity: "AuthAttempt", ipAddress: ip, details: { method: "password", outcome: "invalid_credentials" } });
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    if (user.lockedUntil && user.lockedUntil > new Date()) {
      await recordAuditLog({ userId: user.id, action: "ADMIN_LOGIN_BLOCKED", entity: "User", entityId: user.id, ipAddress: ip, details: { method: "password", outcome: "account_locked" } });
      return NextResponse.json(
        { error: "Account temporarily locked. Try again later." },
        { status: 423 }
      );
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!valid) {
      const nextFailed = user.failedLogins + 1;
      await prisma.user.update({
        where: { id: user.id },
        data: {
          failedLogins: nextFailed,
          lockedUntil:
            nextFailed >= 5 ? new Date(Date.now() + 15 * 60_000) : null,
        },
      });
      await recordAuditLog({ userId: user.id, action: "ADMIN_LOGIN_FAILED", entity: "User", entityId: user.id, ipAddress: ip, details: { method: "password", outcome: "invalid_credentials" } });
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { failedLogins: 0, lockedUntil: null },
    });

    if (!checkRateLimit(`email-mfa:${user.id}`, 5, 15 * 60_000).allowed) {
      return NextResponse.json({ error: "Too many verification emails. Try again later." }, { status: 429 });
    }
    const challenge = await issueEmailMfa(user.id, user.email);
    const response = NextResponse.json({ ok: true, mfaRequired: true, emailSent: challenge.emailSent });
    setMfaCookie(response, challenge.token);
    return response;
  } catch (error) {
    console.error("Admin login/MFA request failed:", error instanceof Error ? `${error.name}: ${error.message}` : "Unknown error");
    return NextResponse.json({ error: "Could not send the verification code. Check email delivery settings." }, { status: 503 });
  }
}
