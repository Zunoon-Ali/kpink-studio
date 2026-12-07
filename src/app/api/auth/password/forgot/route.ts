import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { createPasswordResetToken } from "@/lib/auth/password-reset";
import { sendPasswordResetEmail } from "@/lib/auth/email-mfa";
import { isAllowedAdminEmail } from "@/lib/auth/admin-allowlist";
import { checkRateLimit } from "@/lib/security/rate-limit";

const ACCEPTED = { ok: true, message: "If that email is eligible, a reset link will arrive shortly." };

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!checkRateLimit(`password-reset:${ip}`, 5, 60 * 60_000).allowed) {
    return NextResponse.json({ error: "Please wait before requesting another reset link." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (!email || !isAllowedAdminEmail(email)) return NextResponse.json(ACCEPTED);
    if (!checkRateLimit(`password-reset-account:${email}`, 3, 60 * 60_000).allowed) {
      return NextResponse.json(ACCEPTED);
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (user?.isActive) {
      const token = await createPasswordResetToken(user.id, user.email, user.passwordHash);
      const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin).replace(/\/$/, "");
      const resetUrl = new URL(`/login/forgot-password?token=${encodeURIComponent(token)}`, baseUrl).toString();
      await sendPasswordResetEmail(user.email, resetUrl);
    }
  } catch (error) {
    // Keep account existence and mail configuration private from the requestor;
    // retain a safe server-side diagnostic for delivery and database failures.
    console.error("Admin password reset request failed:", error instanceof Error ? `${error.name}: ${error.message}` : "Unknown error");
  }

  return NextResponse.json(ACCEPTED);
}
