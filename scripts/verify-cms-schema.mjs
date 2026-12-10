import { PrismaClient } from "@prisma/client";
import { inspectCmsSchema } from "./lib/cms-schema.mjs";

try {
  const targets = [];
  for (const variable of ["DATABASE_URL", "DIRECT_URL"]) {
    const url = process.env[variable];
    if (!url) {
      targets.push({ target: variable, error: "Environment variable is missing." });
      process.exitCode = 1;
      continue;
    }

    const prisma = new PrismaClient({ datasources: { db: { url } } });
    try {
      const { missing, migrations } = await inspectCmsSchema(prisma);
      targets.push({
        target: variable,
        schema: missing.length ? "incomplete" : "ready",
        missing,
        migrations,
      });
      if (missing.length) process.exitCode = 1;
    } finally {
      await prisma.$disconnect();
    }
  }
  console.info(JSON.stringify({ targets }, null, 2));
} catch (error) {
  console.error(error instanceof Error ? error.message : "Could not inspect the CMS database schema.");
  process.exitCode = 1;
}
