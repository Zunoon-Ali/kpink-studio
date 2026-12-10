import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

const blogSchema = z.object({
  title: z.string().min(2).max(160),
  slug: z.string().min(2).max(160).regex(/^[a-z0-9-]+$/),
  excerpt: z.string().min(5).max(300),
  content: z.string().min(10),
  coverImageUrl: z.string().max(1000).nullish(),
  category: z.string().default("Gifting Guides"),
  isPublished: z.boolean().default(true),
  seoTitle: z.string().max(160).nullish(),
  seoDescription: z.string().max(320).nullish(),
});

export async function GET() {
  try {
    await requireAdminSession(["SUPER_ADMIN", "ADMIN", "CONTENT_MANAGER"]);
    const posts = await prisma.blogPost.findMany({ orderBy: { createdAt: "desc" } });
    return NextResponse.json(posts);
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function POST(req: Request) {
  try {
    await requireAdminSession(["SUPER_ADMIN", "ADMIN", "CONTENT_MANAGER"]);
    const body = await req.json();
    const parsed = blogSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid blog data" },
        { status: 400 }
      );
    }
    const post = await prisma.blogPost.create({
      data: {
        ...parsed.data,
        publishedAt: parsed.data.isPublished ? new Date() : null,
      },
    });
    return NextResponse.json(post, { status: 201 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to create post";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  try {
    await requireAdminSession(["SUPER_ADMIN", "ADMIN", "CONTENT_MANAGER"]);
    const body = await req.json();
    const id = typeof body.id === "string" ? body.id : null;
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    const parsed = blogSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid blog data" }, { status: 400 });
    }
    const data = { ...(parsed.data as Record<string, unknown>) };
    delete data.id;
    const post = await prisma.blogPost.update({
      where: { id },
      data: {
        ...data,
        ...(typeof data.isPublished === "boolean"
          ? { publishedAt: data.isPublished ? new Date() : null }
          : {}),
      },
    });
    return NextResponse.json(post);
  } catch {
    return NextResponse.json({ error: "Failed to update post" }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  try {
    await requireAdminSession(["SUPER_ADMIN", "ADMIN", "CONTENT_MANAGER"]);
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    await prisma.blogPost.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete post" }, { status: 400 });
  }
}
