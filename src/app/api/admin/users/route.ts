import { NextResponse } from "next/server";
import { z } from "zod";
import { hashPassword, requireAdminSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { recordAuditLog } from "@/lib/security/audit";
import { checkPersistentRateLimit } from "@/lib/security/persistent-rate-limit";

const assignableRoles = ["ADMIN", "CONTENT_MANAGER", "ORDER_MANAGER", "CUSTOMER_SUPPORT"] as const;
const phoneSchema = z.string().trim().max(32).transform((value) => value || null).optional();
const accountSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  phoneNumber: phoneSchema,
  role: z.enum(assignableRoles).default("ADMIN"),
  password: z.string().min(12).max(128),
});

function responseError(error: unknown) {
  if (error instanceof Error && error.message === "UNAUTHORIZED") return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  if (error instanceof Error && error.message === "FORBIDDEN") return NextResponse.json({ error: "Only an admin can manage team accounts." }, { status: 403 });
  if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") return NextResponse.json({ error: "An account already exists for that email." }, { status: 409 });
  console.error("Admin user management request failed", error instanceof Error ? error.message : "Unknown error");
  return NextResponse.json({ error: "Could not complete the account change. Please try again." }, { status: 500 });
}

export async function GET() {
  try {
    const actor = await requireAdminSession(["ADMIN"]);
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, phoneNumber: true, role: true, isActive: true, createdAt: true },
      orderBy: [{ isActive: "desc" }, { createdAt: "asc" }],
    });
    return NextResponse.json({ users, currentUserId: actor.userId }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) { return responseError(error); }
}

export async function POST(request: Request) {
  try {
    const actor = await requireAdminSession(["ADMIN"]);
    const creationLimit = await checkPersistentRateLimit(`admin-users:create:${actor.userId}`, 10, 24 * 60 * 60_000);
    if (!creationLimit.allowed) return NextResponse.json({ error: "Account creation limit reached for today. Please try again tomorrow." }, { status: 429 });
    const parsed = accountSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Enter a name, valid email, role and a password with at least 12 characters." }, { status: 400 });
    const { password, ...fields } = parsed.data;
    const user = await prisma.user.create({
      data: { ...fields, passwordHash: await hashPassword(password), isActive: true },
      select: { id: true, name: true, email: true, phoneNumber: true, role: true, isActive: true, createdAt: true },
    });
    await recordAuditLog({ userId: actor.userId, action: "CREATE_ADMIN_USER", entity: "User", entityId: user.id, details: { email: user.email, role: user.role } });
    return NextResponse.json(user, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) { return responseError(error); }
}

const updateSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(2).max(100).optional(),
  phoneNumber: phoneSchema,
  role: z.enum(assignableRoles).optional(),
  isActive: z.boolean().optional(),
  password: z.string().min(12).max(128).optional(),
}).refine(({ name, phoneNumber, role, isActive, password }) => name !== undefined || phoneNumber !== undefined || role !== undefined || isActive !== undefined || password !== undefined);

export async function PATCH(request: Request) {
  try {
    const actor = await requireAdminSession(["ADMIN"]);
    const parsed = updateSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid account update. Passwords must be at least 12 characters." }, { status: 400 });
    const { id, password, ...fields } = parsed.data;
    const target = await prisma.user.findUnique({ where: { id }, select: { id: true, role: true, isActive: true, email: true } });
    if (!target) return NextResponse.json({ error: "Account not found." }, { status: 404 });
    if (target.role === "SUPER_ADMIN" && actor.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Only a super admin can change a super admin account." }, { status: 403 });
    if (actor.userId === id && fields.isActive === false) return NextResponse.json({ error: "You cannot deactivate your own account." }, { status: 400 });

    const wouldRemoveAdmin = (target.role === "ADMIN" || target.role === "SUPER_ADMIN")
      && ((fields.isActive === false) || (fields.role !== undefined && fields.role !== "ADMIN"));
    if (wouldRemoveAdmin) {
      const otherActiveAdmins = await prisma.user.count({ where: { id: { not: id }, isActive: true, role: { in: ["ADMIN", "SUPER_ADMIN"] } } });
      if (otherActiveAdmins === 0) return NextResponse.json({ error: "Keep at least one active admin account." }, { status: 400 });
    }

    const data = { ...fields, ...(password ? { passwordHash: await hashPassword(password), failedLogins: 0, lockedUntil: null } : {}) };
    const user = await prisma.user.update({ where: { id }, data, select: { id: true, name: true, email: true, phoneNumber: true, role: true, isActive: true, createdAt: true } });
    await recordAuditLog({ userId: actor.userId, action: "UPDATE_ADMIN_USER", entity: "User", entityId: user.id, details: { role: user.role, isActive: user.isActive, passwordChanged: Boolean(password) } });
    return NextResponse.json(user, { headers: { "Cache-Control": "no-store" } });
  } catch (error) { return responseError(error); }
}
