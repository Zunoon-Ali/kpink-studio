import { Suspense } from "react";
import type { Metadata } from "next";
import { io } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { RouteFallback } from "@/components/RouteFallback";

export const instant = false;
export const metadata: Metadata = {
  title: "Gift & Order FAQs",
  description: "Answers about custom handmade gifts, orders, delivery, payment and caring for your K Pink Studio keepsake.",
  alternates: { canonical: "/faq" },
};

const DEFAULT_FAQS = [
  {
    id: "1",
    question: "What handmade gifts can I find at KPink Studio?",
    answer:
      "We craft pipe cleaner flower bouquets, ribbon rose bouquets, mini flower arrangements, flower keychains, floral hair clips, and personalized gift boxes.",
  },
  {
    id: "2",
    question: "Can I customize a gift box or bouquet?",
    answer:
      "Yes! Many of our creations are made to order. You can add personalization notes on the product page or contact us on Instagram @kpinkstudioo.",
  },
];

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
    .findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } })
    .catch(() => []);
  const faqs = dbFaqs.length > 0 ? dbFaqs : DEFAULT_FAQS;

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="text-center font-serif-display text-4xl font-semibold">
        Frequently Asked Questions
      </h1>
      <div className="mt-10 space-y-4">
        {faqs.map((faq) => (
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
