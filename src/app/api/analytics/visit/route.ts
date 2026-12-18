import { createHmac, randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

const RETENTION_DAYS = 30;

function visitorDigest(request: Request): string | null {
  const secret = process.env.ANALYTICS_HASH_SECRET || process.env.AUTH_SECRET;
  if (!secret) return null;

  // Keep the IP only in memory long enough to HMAC it. Never persist or return it.
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = request.headers.get("x-real-ip")?.trim() || forwarded;
  if (!ip || ip.length > 64) return null;

  const userAgent = request.headers.get("user-agent")?.slice(0, 300) || "unknown";
  return createHmac("sha256", secret).update(`${ip}|${userAgent}`).digest("hex");
}

export async function POST(request: Request) {
  try {
    const origin = request.headers.get("origin");
    if (origin) {
      const requestHost = request.headers.get("x-forwarded-host") || request.headers.get("host");
      if (!requestHost || new URL(origin).host !== requestHost) {
        return NextResponse.json({ ok: false }, { status: 403 });
      }
    }

    const body: unknown = await request.json();
    const path = typeof body === "object" && body !== null && "path" in body
      ? (body as { path?: unknown }).path
      : null;
    if (typeof path !== "string" || !path.startsWith("/") || path.length > 180 || path.startsWith("//")) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    if (path.startsWith("/admin") || path.startsWith("/api") || path.startsWith("/_next")) {
      return NextResponse.json({ ok: true });
    }

    const visitorHash = visitorDigest(request);
    if (!visitorHash) return NextResponse.json({ ok: false }, { status: 503 });

    const now = new Date();
    const visitDay = new Date(now.getTime() + 5 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const cutoff = new Date(now.getTime() - RETENTION_DAYS * 24 * 60 * 60 * 1000);
    await prisma.visitorEvent.deleteMany({ where: { createdAt: { lt: cutoff } } });
    await prisma.visitorEvent.createMany({
      data: [{ id: randomUUID(), visitorHash, path, visitDay }],
      skipDuplicates: true,
    });

    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
