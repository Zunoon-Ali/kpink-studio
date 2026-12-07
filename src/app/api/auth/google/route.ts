import { randomBytes, createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { getGoogleBaseUrl, getGoogleRedirectUri } from "@/lib/auth/google-config";

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/api/auth/google",
  maxAge: 300,
};

export async function GET(req: Request) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) return NextResponse.redirect(new URL("/login?authError=google-config", getGoogleBaseUrl(req.url)));

  const state = randomBytes(32).toString("base64url");
  const nonce = randomBytes(32).toString("base64url");
  const verifier = randomBytes(48).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  const redirectUri = getGoogleRedirectUri(req.url);
  const authorizeUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authorizeUrl.search = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    nonce,
    code_challenge: challenge,
    code_challenge_method: "S256",
    prompt: "select_account",
  }).toString();

  const response = NextResponse.redirect(authorizeUrl);
  response.cookies.set("kpink_google_state", state, COOKIE_OPTIONS);
  response.cookies.set("kpink_google_nonce", nonce, COOKIE_OPTIONS);
  response.cookies.set("kpink_google_verifier", verifier, COOKIE_OPTIONS);
  return response;
}
