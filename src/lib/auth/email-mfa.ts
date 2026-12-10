import { createHash, createHmac, randomInt, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import nodemailer, { type Transporter } from "nodemailer";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db/prisma";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { isAllowedAdminEmail } from "@/lib/auth/admin-allowlist";

const MFA_COOKIE = "kpink_login_mfa";
const MFA_METHOD_COOKIE = "kpink_login_method";
const MFA_CODE_TTL_SECONDS = 5 * 60;
const MFA_SESSION_TTL_SECONDS = 10 * 60;

function authSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("AUTH_SECRET must be set to at least 32 characters");
  return secret;
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function hashCode(token: string, code: string): string {
  return createHmac("sha256", authSecret()).update(`${token}:${code}`).digest("hex");
}

export function setMfaCookie(response: import("next/server").NextResponse, token: string, method: "password" | "google" = "password") {
  response.cookies.set(MFA_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/auth",
    maxAge: MFA_SESSION_TTL_SECONDS,
  });
  response.cookies.set(MFA_METHOD_COOKIE, method, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/auth",
    maxAge: MFA_SESSION_TTL_SECONDS,
  });
}

export function clearMfaCookie(response: import("next/server").NextResponse) {
  response.cookies.set(MFA_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/auth",
    maxAge: 0,
  });
  response.cookies.set(MFA_METHOD_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/auth",
    maxAge: 0,
  });
}

export async function getMfaLoginMethod(): Promise<"password" | "google"> {
  return (await cookies()).get(MFA_METHOD_COOKIE)?.value === "google" ? "google" : "password";
}

export async function refreshMfaCookie(response: import("next/server").NextResponse) {
  const cookieStore = await cookies();
  const token = cookieStore.get(MFA_COOKIE)?.value;
  if (!token) return;
  const method = cookieStore.get(MFA_METHOD_COOKIE)?.value === "google" ? "google" : "password";
  setMfaCookie(response, token, method);
}

function createMailer() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const password = process.env.SMTP_PASSWORD;
  const port = Number(process.env.SMTP_PORT || 587);
  if (!host || !user || !password || !Number.isFinite(port)) {
    throw new Error("SMTP is not configured");
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: process.env.SMTP_SECURE === "true" || port === 465,
    auth: { user, pass: password },
  });
  return { transporter, from: process.env.SMTP_FROM || user };
}

async function sendCode(email: string, code: string): Promise<boolean> {
  if (
    process.env.NODE_ENV !== "production" &&
    (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASSWORD)
  ) {
    console.info(`[DEV MFA] Sign-in code for ${email}: ${code}`);
    return false;
  }
  let transporter: Transporter | null = null;
  try {
    const mailer = createMailer();
    transporter = mailer.transporter;
    await transporter.sendMail({
      from: mailer.from,
      to: email,
      subject: "Your K Pink Studio sign-in code",
      text: `Your sign-in code is ${code}. It expires in five minutes. If you did not request this, ignore this email.`,
      html: `<div style="font-family:Arial,sans-serif;color:#302927"><p>Your K Pink Studio sign-in code:</p><p style="font-size:28px;font-weight:700;letter-spacing:8px">${code}</p><p>This code expires in five minutes. If you did not request it, ignore this email.</p></div>`,
    });
    return true;
  } catch (error) {
    console.error("Admin MFA email delivery failed:", error instanceof Error ? `${error.name}: ${error.message}` : "Unknown error");
    if (process.env.NODE_ENV !== "production") {
      console.warn("[DEV MFA] SMTP delivery failed; using the local terminal code.");
      console.info(`[DEV MFA] Sign-in code for ${email}: ${code}`);
      return false;
    }
    return false;
  } finally {
    transporter?.close();
  }
}

export async function sendPasswordResetEmail(email: string, resetUrl: string) {
  const { transporter, from } = createMailer();
  try {
    await transporter.sendMail({
      from,
      to: email,
      subject: "Reset your K Pink Studio admin password",
      text: `Use this one-time link to reset your admin password. It expires in 15 minutes: ${resetUrl}\n\nIf you did not request this, ignore this email.`,
      html: `<div style="font-family:Arial,sans-serif;color:#302927"><p>We received a request to reset your K Pink Studio admin password.</p><p><a href="${resetUrl}">Reset your password</a></p><p>This one-time link expires in 15 minutes. If you did not request this, ignore this email.</p></div>`,
    });
  } finally {
    transporter.close();
  }
}

export async function issueEmailMfa(userId: string, email: string): Promise<{ token: string; emailSent: boolean }> {
  const token = randomBytes(32).toString("base64url");
  const code = String(randomInt(100_000, 1_000_000));
  const challengeId = randomUUID();
  await prisma.$executeRaw`
    INSERT INTO "AdminLoginChallenge" ("id", "userId", "tokenHash", "codeHash", "expiresAt", "createdAt", "attempts")
    VALUES (${challengeId}, ${userId}, ${hashToken(token)}, ${hashCode(token, code)}, ${new Date(Date.now() + MFA_CODE_TTL_SECONDS * 1000)}, NOW(), 0)
  `;

  const emailSent = await sendCode(email, code);
  return { token, emailSent };
}

type MfaResendResult = { status: "sent" | "delivery-failed" | "rate-limited" } | null;

export async function resendEmailMfa(): Promise<MfaResendResult> {
  const token = (await cookies()).get(MFA_COOKIE)?.value;
  if (!token) return null;

  const challenges = await prisma.$queryRaw<Array<{
    id: string;
    userId: string;
    email: string;
    isActive: boolean;
    createdAt: Date;
    consumedAt: Date | null;
  }>>`
    SELECT c."id", c."userId", u."email", u."isActive", c."createdAt", c."consumedAt"
    FROM "AdminLoginChallenge" c
    JOIN "User" u ON u."id" = c."userId"
    WHERE c."tokenHash" = ${hashToken(token)}
    LIMIT 1
  `;
  const challenge = challenges[0];
  if (
    !challenge || challenge.consumedAt || !challenge.isActive ||
    !isAllowedAdminEmail(challenge.email) ||
    Date.now() - challenge.createdAt.getTime() > MFA_SESSION_TTL_SECONDS * 1000
  ) return null;

  if (!checkRateLimit(`email-mfa:${challenge.userId}`, 5, 15 * 60_000).allowed) {
    return { status: "rate-limited" };
  }

  const code = String(randomInt(100_000, 1_000_000));
  const emailSent = await sendCode(challenge.email, code);
  if (!emailSent && process.env.NODE_ENV === "production") {
    return { status: "delivery-failed" };
  }

  const updated = await prisma.$queryRaw<Array<{ id: string }>>`
    UPDATE "AdminLoginChallenge"
    SET "codeHash" = ${hashCode(token, code)},
        "expiresAt" = ${new Date(Date.now() + MFA_CODE_TTL_SECONDS * 1000)},
        "attempts" = 0,
        "createdAt" = NOW()
    WHERE "id" = ${challenge.id}
      AND "tokenHash" = ${hashToken(token)}
      AND "consumedAt" IS NULL
      AND "userId" = ${challenge.userId}
    RETURNING "id"
  `;
  if (updated.length !== 1) return null;

  return { status: emailSent ? "sent" : "delivery-failed" };
}

export async function verifyEmailMfa(code: string) {
  const token = (await cookies()).get(MFA_COOKIE)?.value;
  if (!token || !/^\d{6}$/.test(code)) return null;

  const challenges = await prisma.$queryRaw<Array<{
    id: string;
    userId: string;
    codeHash: string;
    expiresAt: Date;
    attempts: number;
    consumedAt: Date | null;
  }>>`
    SELECT "id", "userId", "codeHash", "expiresAt", "attempts", "consumedAt"
    FROM "AdminLoginChallenge" WHERE "tokenHash" = ${hashToken(token)} LIMIT 1
  `;
  const challenge = challenges[0];
  if (!challenge || challenge.consumedAt || challenge.expiresAt <= new Date()) return null;

  const attempts = await prisma.$queryRaw<Array<{ id: string }>>`
    UPDATE "AdminLoginChallenge" SET "attempts" = "attempts" + 1
    WHERE "id" = ${challenge.id} AND "consumedAt" IS NULL AND "expiresAt" > NOW() AND "attempts" < 5
    RETURNING "id"
  `;
  if (attempts.length !== 1) return null;

  const expected = Buffer.from(challenge.codeHash, "hex");
  const supplied = Buffer.from(hashCode(token, code), "hex");
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) return null;

  const consumed = await prisma.$queryRaw<Array<{ id: string }>>`
    UPDATE "AdminLoginChallenge" SET "consumedAt" = NOW()
    WHERE "id" = ${challenge.id} AND "consumedAt" IS NULL AND "expiresAt" > NOW() AND "attempts" <= 5
    RETURNING "id"
  `;
  if (consumed.length !== 1) return null;

  return prisma.user.findUnique({ where: { id: challenge.userId } });
}
