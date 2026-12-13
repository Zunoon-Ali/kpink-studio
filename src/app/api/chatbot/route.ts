import { NextResponse } from "next/server";
import { chatbotRequestSchema } from "@/lib/validation/schemas";
import { chatbotNeedsAI, chatbotService } from "@/services/chatbot.service";
import { checkPersistentRateLimit } from "@/lib/security/persistent-rate-limit";
import { getAIProvider } from "@/lib/ai/provider";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = chatbotRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { answer: "Please enter a valid question." },
        { status: 400 }
      );
    }
    const clientIp = req.headers.get("x-vercel-forwarded-for")
      ?? req.headers.get("x-real-ip")
      ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
      ?? "unknown";
    const perIp = await checkPersistentRateLimit(`chat:ip:${clientIp}`, 12, 60_000);
    if (!perIp.allowed) {
      const retryAfter = Math.max(1, Math.ceil((perIp.resetAt.getTime() - Date.now()) / 1000));
      return NextResponse.json(
        { answer: "You're sending messages too quickly. Please wait a moment and try again.", aiStatus: "rate_limited" },
        { status: 429, headers: { "Retry-After": String(retryAfter), "Cache-Control": "no-store" } }
      );
    }
    const provider = getAIProvider();
    const isFreeProvider = provider === "openrouter-free";
    let skipAI = false;
    if (provider !== "missing" && chatbotNeedsAI(parsed.data.message)) {
      const global = await checkPersistentRateLimit(
        `chat:global:${provider}`,
        isFreeProvider ? 45 : 300,
        isFreeProvider ? 24 * 60 * 60_000 : 60 * 60_000,
      );
      // Keep the database-backed catalog assistant useful after the AI quota is
      // exhausted. Only skip external generation; still run RAG and return links.
      skipAI = !global.allowed;
    }
    const result = await chatbotService.reply(parsed.data.message, { skipAI });
    return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json(
      {
        answer:
          "Our assistant is temporarily unavailable. Please contact KPink Studio on Instagram @kpinkstudioo or WhatsApp at 0333 3183167.",
        sources: [],
      },
      { status: 500 }
    );
  }
}
