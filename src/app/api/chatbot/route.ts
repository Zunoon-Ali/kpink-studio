import { NextResponse } from "next/server";
import { chatbotRequestSchema } from "@/lib/validation/schemas";
import { chatbotService } from "@/services/chatbot.service";
import { checkRateLimit } from "@/lib/security/rate-limit";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  if (!checkRateLimit(`chat:${ip}`, 20, 60_000).allowed) {
    return NextResponse.json(
      { answer: "You're sending messages too quickly. Please wait a moment." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = chatbotRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { answer: "Please enter a valid question." },
        { status: 400 }
      );
    }
    const result = await chatbotService.reply(
      parsed.data.sessionId,
      parsed.data.message
    );
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      {
        answer:
          "Our assistant is temporarily unavailable. Please reach out on Instagram @kpinkstudioo.",
        sources: [],
      },
      { status: 500 }
    );
  }
}
