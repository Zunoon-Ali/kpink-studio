import { Suspense } from "react";
import type { Metadata } from "next";
import { io } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { RouteFallback } from "@/components/RouteFallback";
import { getSection } from "@/lib/cms";
import { FaqExplorer } from "@/components/storefront/FaqExplorer";

export const instant = false;
export async function generateMetadata(): Promise<Metadata> {
  await io();
  const section = await getSection("faq", "faq-intro");
  const config = section?.config && typeof section.config === "object" ? section.config as Record<string, unknown> : {};
  const title = typeof config.title === "string" ? config.title : "Frequently asked questions";
  const description = typeof config.subtitle === "string" ? config.subtitle : "Helpful answers about KPink Studio handmade gifts, customization and delivery.";
  return { title, description, alternates: { canonical: "/faq" } };
}

export default function FaqPage() { return <Suspense fallback={<RouteFallback/>}><FaqContent/></Suspense>; }

async function FaqContent() {
  await io();
  const [faqs, intro] = await Promise.all([prisma.faq.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }), getSection("faq", "faq-intro")]);
  const copy = intro?.config && typeof intro.config === "object" && !Array.isArray(intro.config) ? intro.config as Record<string, unknown> : {};
  const title = typeof copy.title === "string" && copy.title ? copy.title : "A few helpful details";
  const description = typeof copy.subtitle === "string" && copy.subtitle ? copy.subtitle : "The little details that make choosing and receiving a handmade gift feel simple.";
  const schema = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((faq) => ({ "@type": "Question", name: faq.question, acceptedAnswer: { "@type": "Answer", text: faq.answer } })) };
  return <main className="kp-faq-page"><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}/><header className="kp-faq-heading"><span className="kp-story-overline">KPink Studio · Help &amp; care</span><h1>{title}</h1><p>{description}</p><span className="kp-faq-ornament" aria-hidden="true">✳</span></header><section className="kp-faq-content" aria-label="Frequently asked questions">{faqs.length ? <FaqExplorer items={faqs.map((faq) => ({ id: faq.id, question: faq.question, answer: faq.answer, category: faq.category }))}/> : <p className="kp-faq-empty">No frequently asked questions are published yet. Contact us on Instagram or WhatsApp and we’ll help.</p>}</section></main>;
}
