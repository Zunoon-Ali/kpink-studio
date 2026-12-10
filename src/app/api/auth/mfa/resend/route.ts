import { NextResponse } from "next/server";
import { resendEmailMfa, refreshMfaCookie } from "@/lib/auth/email-mfa";
import { checkRateLimit } from "@/lib/security/rate-limit";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!checkRateLimit(`mfa-resend-ip:${ip}`, 8, 15 * 60_000).allowed) {
    return NextResponse.json({ error: "Too many resend requests. Wait a few minutes and try again." }, { status: 429 });
  }

  try {
    const result = await resendEmailMfa();
    if (!result) {
      return NextResponse.json({ error: "This verification session expired. Start a new sign-in." }, { status: 401 });
    }
    if (result.status === "rate-limited") {
      return NextResponse.json({ error: "Too many verification emails. Wait a few minutes before trying again." }, { status: 429 });
    }

    const response = NextResponse.json({ ok: true, emailSent: result.status === "sent" });
    await refreshMfaCookie(response);
    return response;
  } catch (error) {
    console.error("Admin MFA resend request failed:", error instanceof Error ? `${error.name}: ${error.message}` : "Unknown error");
    return NextResponse.json({ error: "Could not process the resend request. Try again shortly." }, { status: 503 });
  }
}
