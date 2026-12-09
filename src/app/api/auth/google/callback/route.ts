import { createRemoteJWKSet, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { isAllowedAdminEmail } from "@/lib/auth/admin-allowlist";
import { issueEmailMfa, setMfaCookie } from "@/lib/auth/email-mfa";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { getGoogleBaseUrl, getGoogleRedirectUri } from "@/lib/auth/google-config";

const GOOGLE_KEYS = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));
const COOKIE_NAMES = ["kpink_google_state", "kpink_google_nonce", "kpink_google_verifier"];

function failureRedirect(requestUrl: string, reason = "google") {
  const response = NextResponse.redirect(new URL(`/login?authError=${encodeURIComponent(reason)}`, getGoogleBaseUrl(requestUrl)));
  for (const name of COOKIE_NAMES) response.cookies.set(name, "", { path: "/api/auth/google", maxAge: 0 });
  return response;
}

export async function GET(req: Request) {
  const origin = getGoogleBaseUrl(req.url);
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) return failureRedirect(req.url, "google-config");

  const requestUrl = new URL(req.url);
  const code = requestUrl.searchParams.get("code");
  const returnedState = requestUrl.searchParams.get("state");
  const cookieStore = await cookies();
  const expectedState = cookieStore.get("kpink_google_state")?.value;
  const expectedNonce = cookieStore.get("kpink_google_nonce")?.value;
  const verifier = cookieStore.get("kpink_google_verifier")?.value;
  if (!code || !returnedState || !expectedState || returnedState !== expectedState || !expectedNonce || !verifier) {
    console.warn("Google admin callback rejected: state or verifier cookie missing/mismatched.");
    return failureRedirect(req.url, "google-state");
  }

  try {
    const redirectUri = getGoogleRedirectUri(req.url);
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
        code_verifier: verifier,
      }),
      cache: "no-store",
    });
    if (!tokenResponse.ok) {
      const providerError = await tokenResponse.json().catch(() => ({})) as { error?: string };
      console.error("Google OAuth code exchange rejected:", { status: tokenResponse.status, code: providerError.error || "unknown" });
      return failureRedirect(req.url, "google-token");
    }
    const tokenBody = await tokenResponse.json() as { id_token?: string };
    if (!tokenBody.id_token) {
      console.error("Google OAuth token response did not include an ID token.");
      return failureRedirect(req.url, "google-token");
    }

    const { payload } = await jwtVerify(tokenBody.id_token, GOOGLE_KEYS, {
      issuer: ["https://accounts.google.com", "accounts.google.com"],
      audience: clientId,
      clockTolerance: 5,
    });
    const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
    if (payload.nonce !== expectedNonce) {
      console.warn("Google admin callback rejected: nonce mismatch.");
      return failureRedirect(req.url, "google-state");
    }
    if (payload.email_verified !== true) {
      console.warn("Google admin callback rejected: provider email is not verified.");
      return failureRedirect(req.url, "google-email");
    }
    if (!isAllowedAdminEmail(email)) {
      console.warn("Google admin callback rejected: email is not on the admin allowlist.");
      return failureRedirect(req.url, "google-allowlist");
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive) {
      console.warn("Google admin callback rejected: allowlisted user is missing or inactive in the database.");
      return failureRedirect(req.url, "google-user");
    }
    if (!checkRateLimit(`email-mfa:${user.id}`, 5, 15 * 60_000).allowed) return failureRedirect(req.url, "rate-limit");

    const challenge = await issueEmailMfa(user.id, email);
    const verifyUrl = new URL("/login/verify", origin);
    if (!challenge.emailSent) verifyUrl.searchParams.set("delivery", "failed");
    const response = NextResponse.redirect(verifyUrl);
    setMfaCookie(response, challenge.token, "google");
    for (const name of COOKIE_NAMES) response.cookies.set(name, "", { path: "/api/auth/google", maxAge: 0 });
    return response;
  } catch (error) {
    console.error("Google admin sign-in failed:", error instanceof Error ? `${error.name}: ${error.message}` : "Unknown error");
    return failureRedirect(req.url, "google");
  }
}
