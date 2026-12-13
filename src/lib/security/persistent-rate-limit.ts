import { createHmac } from "node:crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: Date;
}

let lastPruneAt = 0;

/** Atomic Postgres sliding-window counter shared across serverless instances. */
export async function checkPersistentRateLimit(
  identity: string,
  limit: number,
  windowMs: number,
): Promise<RateLimitResult> {
  const hashSecret = process.env.AUTH_SECRET || process.env.DATABASE_URL || "kpink-rate-limit";
  const key = createHmac("sha256", hashSecret).update(identity).digest("hex");
  const rows = await prisma.$queryRaw<Array<{ count: number; resetAt: Date }>>(Prisma.sql`
    INSERT INTO "public"."RateLimitBucket" ("key", "count", "resetAt")
    VALUES (${key}, 1, NOW() + (${windowMs} * INTERVAL '1 millisecond'))
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE
        WHEN "RateLimitBucket"."resetAt" <= NOW() THEN 1
        ELSE LEAST("RateLimitBucket"."count" + 1, ${limit} + 1)
      END,
      "resetAt" = CASE
        WHEN "RateLimitBucket"."resetAt" <= NOW() THEN NOW() + (${windowMs} * INTERVAL '1 millisecond')
        ELSE "RateLimitBucket"."resetAt"
      END
    RETURNING "count", "resetAt"
  `);

  const result = rows[0];
  const now = Date.now();
  if (now - lastPruneAt > 60_000) {
    lastPruneAt = now;
    void prisma.rateLimitBucket.deleteMany({ where: { resetAt: { lt: new Date(now - 60 * 60_000) } } }).catch(() => undefined);
  }
  return { allowed: result.count <= limit, remaining: Math.max(0, limit - result.count), resetAt: result.resetAt };
}
