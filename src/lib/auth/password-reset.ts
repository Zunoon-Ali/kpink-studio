import { createHash } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";

const TOKEN_TTL = "15m";
const ISSUER = "kpink-studio-admin";
const AUDIENCE = "kpink-admin-password-reset";

function getSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("AUTH_SECRET must be set to at least 32 characters.");
  return new TextEncoder().encode(secret);
}

export function passwordFingerprint(passwordHash: string) {
  return createHash("sha256").update(passwordHash).digest("base64url");
}

export async function createPasswordResetToken(userId: string, email: string, passwordHash: string) {
  return new SignJWT({ email, passwordFingerprint: passwordFingerprint(passwordHash), purpose: "password-reset" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(TOKEN_TTL)
    .sign(getSecret());
}

export async function verifyPasswordResetToken(token: string) {
  const { payload } = await jwtVerify(token, getSecret(), { issuer: ISSUER, audience: AUDIENCE });
  if (
    payload.purpose !== "password-reset" ||
    typeof payload.sub !== "string" ||
    typeof payload.email !== "string" ||
    typeof payload.passwordFingerprint !== "string"
  ) return null;

  return {
    userId: payload.sub,
    email: payload.email,
    passwordFingerprint: payload.passwordFingerprint,
  };
}
