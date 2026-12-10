import { Suspense } from "react";
import type { Metadata } from "next";
import { io } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { RouteFallback } from "@/components/RouteFallback";
import { getSection } from "@/lib/cms";

export const instant = false;
export async function generateMetadata(): Promise<Metadata> {
  await io();
  const section = await getSection("faq", "faq-intro");
  const config = section?.config && typeof section.config === "object" ? section.config as Record<string, unknown> : {};
  const title = typeof config.title === "string" ? config.title : undefined;
  const description = typeof config.subtitle === "string" ? config.subtitle : undefined;
  return { title, description, alternates: { canonical: "/faq" } };
}

export default function FaqPage() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <FaqContent />
    </Suspense>
  );
}

async function FaqContent() {
  await io();
  const dbFaqs = await prisma.faq
    .findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } });
  const intro = await getSection("faq", "faq-intro");
  const copy = intro?.config && typeof intro.config === "object" && !Array.isArray(intro.config)
    ? intro.config as Record<string, unknown>
    : {};
  const title = typeof copy.title === "string" ? copy.title : "";

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      {title && <h1 className="text-center font-serif-display text-4xl font-semibold">{title}</h1>}
      <div className="mt-10 space-y-4">
        {dbFaqs.length === 0 ? <p className="text-center text-sm text-[var(--kp-text)]/70">No frequently asked questions are published yet.</p> : dbFaqs.map((faq) => (
          <div
            key={faq.id}
            className="rounded-3xl border border-[var(--kp-soft-pink)] bg-white p-6"
          >
            <h2 className="font-serif-display text-lg font-semibold">
              {faq.question}
            </h2>
            <p className="mt-2 text-sm text-[var(--kp-text)]/80">{faq.answer}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
