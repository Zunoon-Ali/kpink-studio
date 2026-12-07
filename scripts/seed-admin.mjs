import { readFile } from "node:fs/promises";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

try {
  const password = process.env.ADMIN_INITIAL_PASSWORD;
  if (!password || password.length < 12) {
    throw new Error("Set ADMIN_INITIAL_PASSWORD to a password of at least 12 characters before running this command.");
  }
  if (!process.env.DATABASE_URL || process.env.DATABASE_URL.includes("ep-example")) {
    throw new Error("Set DATABASE_URL to your real PostgreSQL database before seeding admins.");
  }

  const emailFile = new URL("../src/lib/auth/admin-allowlist.json", import.meta.url);
  const emails = JSON.parse(await readFile(emailFile, "utf8"));
  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.$transaction(emails.map((email) => prisma.user.upsert({
    where: { email },
    update: { name: "KPink Studio Admin", passwordHash, role: "SUPER_ADMIN", isActive: true, failedLogins: 0, lockedUntil: null },
    create: { email, name: "KPink Studio Admin", passwordHash, role: "SUPER_ADMIN", isActive: true },
  })));
  console.log(`Seeded ${emails.length} allowlisted admin accounts. Password hashes are stored in PostgreSQL.`);
} catch (error) {
  console.error(error instanceof Error ? error.message : "Admin seeding failed.");
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
