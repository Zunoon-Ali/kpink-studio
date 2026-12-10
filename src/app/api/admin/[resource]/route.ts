import { NextResponse } from "next/server";
import type { UserRole } from "@prisma/client";
import { requireAdminSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { recordAuditLog } from "@/lib/security/audit";
import {
  bannerSchema,
  brandSchema,
  categorySchema,
  collectionSchema,
  couponSchema,
  faqSchema,
  navigationSchema,
  pageSectionSchema,
  popupSchema,
  processStepSchema,
  socialLinkSchema,
  testimonialSchema,
} from "@/lib/validation/resources";
import { z } from "zod";

type Delegate = {
  findMany: (args?: Record<string, unknown>) => Promise<unknown[]>;
  count: (args?: Record<string, unknown>) => Promise<number>;
  create: (args: { data: Record<string, unknown> }) => Promise<unknown>;
  update: (args: { where: Record<string, unknown>; data: Record<string, unknown> }) => Promise<unknown>;
  delete: (args: { where: Record<string, unknown> }) => Promise<unknown>;
};

interface ResourceDef {
  delegate: Delegate;
  schema: z.ZodTypeAny;
  roles: UserRole[];
  entity: string;
  searchFields?: string[];
  defaultOrderBy?: Record<string, unknown>;
  idParam?: string;
}

const CONTENT_ROLES: UserRole[] = ["SUPER_ADMIN", "ADMIN", "CONTENT_MANAGER"];
const ADMIN_ROLES: UserRole[] = ["SUPER_ADMIN", "ADMIN"];

const RESOURCES: Record<string, ResourceDef> = {
  categories: {
    delegate: prisma.category as unknown as Delegate,
    schema: categorySchema,
    roles: CONTENT_ROLES,
    entity: "Category",
    searchFields: ["name", "slug"],
    defaultOrderBy: { sortOrder: "asc" },
  },
  brands: {
    delegate: prisma.brand as unknown as Delegate,
    schema: brandSchema,
    roles: CONTENT_ROLES,
    entity: "Brand",
    searchFields: ["name", "slug"],
    defaultOrderBy: { sortOrder: "asc" },
  },
  collections: {
    delegate: prisma.collection as unknown as Delegate,
    schema: collectionSchema,
    roles: CONTENT_ROLES,
    entity: "Collection",
    searchFields: ["name", "slug"],
    defaultOrderBy: { sortOrder: "asc" },
  },
  faqs: {
    delegate: prisma.faq as unknown as Delegate,
    schema: faqSchema,
    roles: CONTENT_ROLES,
    entity: "Faq",
    searchFields: ["question", "answer", "category"],
    defaultOrderBy: { sortOrder: "asc" },
  },
  banners: {
    delegate: prisma.banner as unknown as Delegate,
    schema: bannerSchema,
    roles: CONTENT_ROLES,
    entity: "Banner",
    searchFields: ["title", "description"],
    defaultOrderBy: { sortOrder: "asc" },
  },
  navigation: {
    delegate: prisma.navigationItem as unknown as Delegate,
    schema: navigationSchema,
    roles: CONTENT_ROLES,
    entity: "NavigationItem",
    searchFields: ["label", "href"],
    defaultOrderBy: { sortOrder: "asc" },
  },
  "social-links": {
    delegate: prisma.socialLink as unknown as Delegate,
    schema: socialLinkSchema,
    roles: CONTENT_ROLES,
    entity: "SocialLink",
    searchFields: ["platform", "handle"],
    defaultOrderBy: { sortOrder: "asc" },
  },
  testimonials: {
    delegate: prisma.testimonial as unknown as Delegate,
    schema: testimonialSchema,
    roles: CONTENT_ROLES,
    entity: "Testimonial",
    searchFields: ["customerName", "quote", "roleOrCity"],
    defaultOrderBy: { sortOrder: "asc" },
  },
  "process-steps": {
    delegate: prisma.processStep as unknown as Delegate,
    schema: processStepSchema,
    roles: CONTENT_ROLES,
    entity: "ProcessStep",
    searchFields: ["title", "description"],
    defaultOrderBy: { sortOrder: "asc" },
  },
  popup: {
    delegate: prisma.popupCampaign as unknown as Delegate,
    schema: popupSchema,
    roles: ADMIN_ROLES,
    entity: "PopupCampaign",
    searchFields: ["title", "couponCode"],
    defaultOrderBy: { sortOrder: "asc" },
  },
  coupons: {
    delegate: prisma.coupon as unknown as Delegate,
    schema: couponSchema,
    roles: ADMIN_ROLES,
    entity: "Coupon",
    searchFields: ["code", "description"],
    defaultOrderBy: { createdAt: "desc" },
  },
  "page-sections": {
    delegate: prisma.pageSection as unknown as Delegate,
    schema: pageSectionSchema,
    roles: CONTENT_ROLES,
    entity: "PageSection",
    searchFields: ["sectionKey", "title"],
    defaultOrderBy: { pageKey: "asc" },
  },
  media: {
    delegate: prisma.mediaAsset as unknown as Delegate,
    schema: z.object({}).passthrough(),
    roles: CONTENT_ROLES,
    entity: "MediaAsset",
    searchFields: ["fileName", "altText"],
    defaultOrderBy: { createdAt: "desc" },
  },
};

function resolveResource(raw: string): ResourceDef | null {
  return RESOURCES[raw] ?? null;
}

function errorResponse(err: unknown) {
  const msg = err instanceof Error ? err.message : "Request failed";
  const status = msg === "UNAUTHORIZED" ? 401 : msg === "FORBIDDEN" ? 403 : 400;
  return NextResponse.json({ error: msg }, { status });
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ resource: string }> }
) {
  try {
    const { resource } = await params;
    const def = resolveResource(resource);
    if (!def) return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
    await requireAdminSession(def.roles);

    const url = new URL(req.url);
    const page = Math.max(Number.parseInt(url.searchParams.get("page") || "1", 10) || 1, 1);
    const pageSize = Math.min(Math.max(Number.parseInt(url.searchParams.get("pageSize") || "50", 10) || 50, 1), 200);
    const q = url.searchParams.get("q")?.trim().slice(0, 120) || "";
    const location = url.searchParams.get("location")?.trim();

    const where: Record<string, unknown> = {};
    if (q && def.searchFields?.length) {
      where.OR = def.searchFields.map((f) => ({ [f]: { contains: q, mode: "insensitive" } }));
    }
    if (location && resource === "navigation") where.location = location;

    const orderBy = def.defaultOrderBy ?? { createdAt: "desc" };

    if (url.searchParams.get("all") === "1") {
      const items = await def.delegate.findMany({ where, orderBy });
      return NextResponse.json({ items });
    }

    const [items, total] = await Promise.all([
      def.delegate.findMany({
        where,
        orderBy,
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      def.delegate.count({ where }),
    ]);
    return NextResponse.json({ items, total, page, pageSize });
  } catch (err) {
    return errorResponse(err);
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ resource: string }> }
) {
  try {
    const { resource } = await params;
    const def = resolveResource(resource);
    if (!def) return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
    const session = await requireAdminSession(def.roles);
    if (resource === "media") {
      return NextResponse.json({ error: "Use /api/admin/upload for media" }, { status: 400 });
    }

    const body = await req.json();
    const parsed = def.schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid data" },
        { status: 400 }
      );
    }

    const data = parsed.data as Record<string, unknown>;
    const item = (await def.delegate.create({ data })) as { id: string };
    await recordAuditLog({
      userId: session.userId,
      action: `CREATE_${def.entity.toUpperCase()}`,
      entity: def.entity,
      entityId: item.id,
    });
    return NextResponse.json(item, { status: 201 });
  } catch (err) {
    return errorResponse(err);
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ resource: string }> }
) {
  try {
    const { resource } = await params;
    const def = resolveResource(resource);
    if (!def) return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
    const session = await requireAdminSession(def.roles);
    if (resource === "media") {
      return NextResponse.json({ error: "Media is managed via /api/admin/upload" }, { status: 400 });
    }

    const body = await req.json();
    const id = typeof body.id === "string" ? body.id : null;
    if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });

    const partialFn = (def.schema as unknown as { partial?: () => z.ZodTypeAny }).partial;
    const partial = typeof partialFn === "function" ? partialFn.call(def.schema) : def.schema;
    const parsed = partial.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid data" },
        { status: 400 }
      );
    }

    const data = { ...(parsed.data as Record<string, unknown>) };
    delete data.id;
    const item = await def.delegate.update({ where: { id }, data });
    await recordAuditLog({
      userId: session.userId,
      action: `UPDATE_${def.entity.toUpperCase()}`,
      entity: def.entity,
      entityId: id,
    });
    return NextResponse.json(item);
  } catch (err) {
    return errorResponse(err);
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ resource: string }> }
) {
  try {
    const { resource } = await params;
    const def = resolveResource(resource);
    if (!def) return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
    const session = await requireAdminSession(def.roles);
    if (resource === "media") {
      return NextResponse.json({ error: "Media is managed via /api/admin/upload" }, { status: 400 });
    }

    const id = new URL(req.url).searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });

    await def.delegate.delete({ where: { id } });
    await recordAuditLog({
      userId: session.userId,
      action: `DELETE_${def.entity.toUpperCase()}`,
      entity: def.entity,
      entityId: id,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
