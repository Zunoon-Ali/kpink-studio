import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { UserRole } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { passwordFingerprint } from "@/lib/auth/password-reset";

const SESSION_COOKIE = "kpink_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
  passwordFingerprint: string;
}

function getJwtSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET must be set to at least 32 characters.");
  }
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSessionToken(
  payload: Omit<SessionPayload, "passwordFingerprint">
): Promise<string> {
  const user = await prisma.user.findUnique({ where: { id: payload.userId }, select: { passwordHash: true, isActive: true } });
  if (!user?.isActive) throw new Error("Admin account is not active.");
  return new SignJWT({ ...payload, passwordFingerprint: passwordFingerprint(user.passwordHash) })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(getJwtSecret());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    const userId = String(payload.userId);
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true, name: true, role: true, passwordHash: true, isActive: true } });
    if (!user?.isActive || payload.email !== user.email || payload.passwordFingerprint !== passwordFingerprint(user.passwordHash)) return null;
    return {
      userId,
      email: user.email,
      name: user.name,
      role: user.role,
      passwordFingerprint: passwordFingerprint(user.passwordHash),
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function getCurrentSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

const ROLE_HIERARCHY: Record<UserRole, number> = {
  SUPER_ADMIN: 5,
  ADMIN: 4,
  CONTENT_MANAGER: 3,
  ORDER_MANAGER: 3,
  CUSTOMER_SUPPORT: 2,
};

export function hasRequiredRole(
  userRole: UserRole,
  allowedRoles: UserRole[]
): boolean {
  if (userRole === "SUPER_ADMIN") return true;
  if (allowedRoles.includes(userRole)) return true;
  return ROLE_HIERARCHY[userRole] >= 4 && allowedRoles.includes("ADMIN");
}

export async function requireAdminSession(
  allowedRoles: UserRole[] = ["SUPER_ADMIN", "ADMIN"]
): Promise<SessionPayload> {
  const session = await getCurrentSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
  if (!hasRequiredRole(session.role, allowedRoles)) {
    throw new Error("FORBIDDEN");
  }
  return session;
}
