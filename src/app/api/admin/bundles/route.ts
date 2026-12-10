import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { recordAuditLog } from "@/lib/security/audit";
import { bundleSchema } from "@/lib/validation/resources";

const ROLES = ["SUPER_ADMIN", "ADMIN"] as const;

export async function GET() {
  try {
    await requireAdminSession([...ROLES]);
    const bundles = await prisma.bundle.findMany({
      include: {
        items: { include: { product: { select: { title: true, slug: true, images: { take: 1, orderBy: { sortOrder: "asc" } } } } } },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ items: bundles });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "UNAUTHORIZED";
    return NextResponse.json({ error: msg }, { status: msg === "FORBIDDEN" ? 403 : 401 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireAdminSession([...ROLES]);
    const parsed = bundleSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid bundle" }, { status: 400 });
    }
    const { items, ...data } = parsed.data;
    const bundle = await prisma.bundle.create({
      data: {
        ...data,
        items: { create: items.map((i) => ({ productId: i.productId, quantity: i.quantity })) },
      },
      include: { items: true },
    });
    await recordAuditLog({ userId: session.userId, action: "CREATE_BUNDLE", entity: "Bundle", entityId: bundle.id });
    return NextResponse.json(bundle, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await requireAdminSession([...ROLES]);
    const body = await req.json();
    const id = typeof body.id === "string" ? body.id : null;
    if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });
    const parsed = bundleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid bundle" }, { status: 400 });
    }
    const { items, ...data } = parsed.data;
    const bundle = await prisma.bundle.update({
      where: { id },
      data: {
        ...data,
        items: {
          deleteMany: {},
          create: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        },
      },
      include: { items: true },
    });
    await recordAuditLog({ userId: session.userId, action: "UPDATE_BUNDLE", entity: "Bundle", entityId: id });
    return NextResponse.json(bundle);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await requireAdminSession([...ROLES]);
    const id = new URL(req.url).searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });
    await prisma.bundle.delete({ where: { id } });
    await recordAuditLog({ userId: session.userId, action: "DELETE_BUNDLE", entity: "Bundle", entityId: id });
    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
