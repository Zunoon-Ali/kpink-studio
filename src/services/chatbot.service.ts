import type { IChatbotService } from "@/contracts/services";
import { prisma } from "@/lib/db/prisma";
import { isAiConfigured } from "@/lib/env";

export const chatbotService: IChatbotService = {
  async reply(sessionId: string, message: string) {
    const query = message.trim();
    const terms = query
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length > 2)
      .slice(0, 5);

    const [products, faqs, docs] = await Promise.all([
      prisma.product
        .findMany({
          where: {
            status: { in: ["PUBLISHED", "MADE_TO_ORDER", "CONCEPT", "COMING_SOON"] },
            OR: terms.length
              ? terms.map((t) => ({
                  title: { contains: t, mode: "insensitive" as const },
                }))
              : undefined,
          },
          take: 4,
        })
        .catch(() => []),
      prisma.faq
        .findMany({ where: { isActive: true }, take: 3 })
        .catch(() => []),
      prisma.knowledgeDocument
        .findMany({ where: { isActive: true }, take: 3 })
        .catch(() => []),
    ]);

    const sources = products.map((p) => ({
      title: p.title,
      href: `/products/${p.slug}`,
    }));

    let answer = "";

    if (isAiConfigured()) {
      const contextLines = [
        ...products.map(
          (p) =>
            `Product: ${p.title} | Price: PKR ${Number(p.salePrice ?? p.basePrice)} | Status: ${p.status}`
        ),
        ...faqs.map((f) => `FAQ: ${f.question} -> ${f.answer}`),
        ...docs.map((d) => `Doc (${d.title}): ${d.content}`),
      ].join("\n");

      try {
        const res = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.AI_PROVIDER_API_KEY}`,
          },
          body: JSON.stringify({
            model: process.env.AI_MODEL || "gpt-4o-mini",
            max_tokens: 300,
            messages: [
              {
                role: "system",
                content:
                  "You are KPink Studio's helpful assistant. Understand English and Roman Urdu. Only state facts, prices, and products present in the provided context. Never invent prices or availability. If unsure, suggest contacting @kpinkstudioo on Instagram.",
              },
              {
                role: "user",
                content: `Context:\n${contextLines || "No matching records."}\n\nCustomer question: ${query}`,
              },
            ],
          }),
        });
        const data = await res.json();
        answer = data.choices?.[0]?.message?.content?.trim() || "";
      } catch {
        answer = "";
      }
    }

    if (!answer) {
      if (products.length > 0) {
        const list = products
          .map(
            (p) =>
              `${p.title} (PKR ${Number(p.salePrice ?? p.basePrice).toLocaleString()})`
          )
          .join(", ");
        answer = `Here are matching creations from KPink Studio: ${list}. Click any link below to view details or customize your order!`;
      } else {
        answer =
          "Assalam-o-Alaikum! I couldn't find an exact match in our catalogue right now. You can browse our collections or message us on Instagram @kpinkstudioo for custom handmade gifts.";
      }
    }

    try {
      const conv = await prisma.chatbotConversation.create({
        data: {
          sessionId,
          messages: {
            create: [
              { role: "user", content: query },
              { role: "assistant", content: answer },
            ],
          },
        },
      });
      void conv;
    } catch {
      // non-fatal logging
    }

    return { answer, sources };
  },
};
