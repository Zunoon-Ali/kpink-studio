import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/session";
import { productInputSchema } from "@/lib/validation/schemas";
import { prisma } from "@/lib/db/prisma";
import { recordAuditLog } from "@/lib/security/audit";

export async function GET(req: Request) {
  try {
    await requireAdminSession(["SUPER_ADMIN", "ADMIN", "CONTENT_MANAGER"]);
    const params = new URL(req.url).searchParams;
    const page = Math.max(Number.parseInt(params.get("page") || "1", 10) || 1, 1);
    const query = params.get("q")?.trim().slice(0, 120) || "";
    const where = query ? { OR: [
      { title: { contains: query, mode: "insensitive" as const } },
      { sku: { contains: query, mode: "insensitive" as const } },
    ] } : {};
    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: { category: true, collection: true, images: { orderBy: { sortOrder: "asc" }, take: 1 } },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * 20,
        take: 20,
      }),
      prisma.product.count({ where }),
    ]);
    return NextResponse.json({ products, total, page, pageSize: 20 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "UNAUTHORIZED";
    return NextResponse.json({ error: msg }, { status: msg === "FORBIDDEN" ? 403 : 401 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireAdminSession(["SUPER_ADMIN", "ADMIN", "CONTENT_MANAGER"]);
    const body = await req.json();
    const parsed = productInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid product data" },
        { status: 400 }
      );
    }

    const { imageUrl, imageAlt, ...productData } = parsed.data;
    const product = await prisma.product.create({
      data: {
        ...productData,
        images: imageUrl ? { create: { url: imageUrl, altText: imageAlt || parsed.data.title, isPrimary: true } } : undefined,
      },
    });
    await recordAuditLog({
      userId: session.userId,
      action: "CREATE_PRODUCT",
      entity: "Product",
      entityId: product.id,
      details: { title: product.title, sku: product.sku },
    });
    return NextResponse.json(product, { status: 201 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Error creating product";
    const status = msg === "UNAUTHORIZED" ? 401 : msg === "FORBIDDEN" ? 403 : 400;
    return NextResponse.json({ error: msg }, { status });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await requireAdminSession(["SUPER_ADMIN", "ADMIN", "CONTENT_MANAGER"]);
    const body = await req.json();
    if (typeof body.id !== "string" || body.id.length < 1) {
      return NextResponse.json({ error: "Product id is required" }, { status: 400 });
    }
    const parsed = productInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid product data" }, { status: 400 });
    }
    const { imageUrl, imageAlt, ...productData } = parsed.data;
    const product = await prisma.product.update({
      where: { id: body.id },
      data: {
        ...productData,
        ...(Object.hasOwn(body, "imageUrl") ? {
          images: {
            deleteMany: {},
            ...(imageUrl ? { create: { url: imageUrl, altText: imageAlt || parsed.data.title, isPrimary: true } } : {}),
          },
        } : {}),
      },
    });
    await recordAuditLog({
      userId: session.userId,
      action: "UPDATE_PRODUCT",
      entity: "Product",
      entityId: product.id,
      details: { title: product.title, sku: product.sku },
    });
    return NextResponse.json(product);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Error updating product";
    const status = msg === "UNAUTHORIZED" ? 401 : msg === "FORBIDDEN" ? 403 : 400;
    return NextResponse.json({ error: msg }, { status });
  }
}
