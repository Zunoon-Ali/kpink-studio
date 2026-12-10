import { NextResponse } from "next/server";
import { createSessionToken, setSessionCookie } from "@/lib/auth/session";
import { isAllowedAdminEmail } from "@/lib/auth/admin-allowlist";
import { clearMfaCookie, getMfaLoginMethod, verifyEmailMfa } from "@/lib/auth/email-mfa";
import { loginCodeSchema } from "@/lib/validation/schemas";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { recordAuditLog } from "@/lib/security/audit";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!checkRateLimit(`mfa-verify:${ip}`, 10, 60_000).allowed) {
    return NextResponse.json({ error: "Too many verification attempts. Try again later." }, { status: 429 });
  }

  const parsed = loginCodeSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter the six-digit code from your email." }, { status: 400 });

  try {
    const user = await verifyEmailMfa(parsed.data.code);
    if (!user || !user.isActive || !isAllowedAdminEmail(user.email)) {
      await recordAuditLog({ action: "ADMIN_MFA_FAILED", entity: "AuthAttempt", ipAddress: ip, details: { method: "email-otp", outcome: "invalid_or_expired" } });
      return NextResponse.json({ error: "That code is invalid or expired. Use Resend code below, then try the newest code." }, { status: 401 });
    }

    const token = await createSessionToken({ userId: user.id, email: user.email, name: user.name, role: user.role });
    await setSessionCookie(token);
    const method = await getMfaLoginMethod();
    await recordAuditLog({ userId: user.id, action: "ADMIN_LOGIN", entity: "User", entityId: user.id, ipAddress: ip, details: { method: `${method}+email-otp` } });

    const response = NextResponse.json({ ok: true, role: user.role });
    clearMfaCookie(response);
    return response;
  } catch {
    return NextResponse.json({ error: "Could not verify the code. Please try again." }, { status: 503 });
  }
}
