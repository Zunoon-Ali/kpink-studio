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
        include: {
          category: true,
          collection: true,
          brand: true,
          images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
        },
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

    const { imageUrl, imageAlt, images, ...productData } = parsed.data;
    const gallery =
      images && images.length > 0
        ? images.map((img, idx) => ({
            url: img.url,
            altText: img.altText || parsed.data.title,
            isPrimary: img.isPrimary ?? idx === 0,
            sortOrder: idx,
            brightness: img.brightness,
            contrast: img.contrast,
            saturation: img.saturation,
          }))
        : imageUrl
          ? [{ url: imageUrl, altText: imageAlt || parsed.data.title, isPrimary: true, sortOrder: 0 }]
          : [];
    const product = await prisma.product.create({
      data: {
        ...productData,
        images: gallery.length > 0 ? { create: gallery } : undefined,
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
    const { imageUrl, imageAlt, images, ...productData } = parsed.data;
    const hasGalleryInput = Array.isArray(images);
    const gallery = hasGalleryInput
      ? (images ?? []).map((img, idx) => ({
          url: img.url,
          altText: img.altText || parsed.data.title,
          isPrimary: img.isPrimary ?? idx === 0,
          sortOrder: idx,
          brightness: img.brightness,
          contrast: img.contrast,
          saturation: img.saturation,
        }))
      : imageUrl !== undefined
        ? imageUrl
          ? [{ url: imageUrl, altText: imageAlt || parsed.data.title, isPrimary: true, sortOrder: 0 }]
          : []
        : null;
    const product = await prisma.product.update({
      where: { id: body.id },
      data: {
        ...productData,
        ...(gallery !== null
          ? { images: { deleteMany: {}, ...(gallery.length > 0 ? { create: gallery } : {}) } }
          : {}),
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

export async function DELETE(req: Request) {
  try {
    const session = await requireAdminSession(["SUPER_ADMIN", "ADMIN"]);
    const id = new URL(req.url).searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });
    await prisma.product.delete({ where: { id } });
    await recordAuditLog({
      userId: session.userId,
      action: "DELETE_PRODUCT",
      entity: "Product",
      entityId: id,
    });
    return NextResponse.json({ ok: true });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Error deleting product";
    const status = msg === "UNAUTHORIZED" ? 401 : msg === "FORBIDDEN" ? 403 : 400;
    return NextResponse.json({ error: msg }, { status });
  }
}
