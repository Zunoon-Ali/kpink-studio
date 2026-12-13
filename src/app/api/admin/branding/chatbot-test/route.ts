import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/session";
import { generateAIText, getAIProvider, isAIRequestError } from "@/lib/ai/provider";
import { checkPersistentRateLimit } from "@/lib/security/persistent-rate-limit";

const safeMessages: Record<string, string> = {
  MISSING_KEY: "Add OPENROUTER_API_KEY for the no-card free model, or GEMINI_API_KEY for Gemini, to this deployment's server environment.",
  INVALID_KEY: "The AI provider rejected the API key. Verify the key in Vercel and redeploy.",
  BILLING_REQUIRED: "Google reports billing is required or enabled Gemini usage is unavailable for this project. Check the Google AI Studio billing page for the API-key project.",
  QUOTA_LIMIT: "The AI provider's free request limit may have been reached. OpenRouter free models allow up to 50 requests per day; try again after the limit resets.",
  MODEL_UNAVAILABLE: "The selected AI model is temporarily unavailable. Try again later.",
  PROVIDER_ERROR: "The AI provider returned an unexpected response. Check the provider account and deployment logs.",
  NETWORK_ERROR: "The server could not reach the AI provider. Check outbound network access and try again.",
};

export async function POST() {
  try {
    await requireAdminSession(["SUPER_ADMIN", "ADMIN"]);
  } catch (error) {
    const message = error instanceof Error ? error.message : "UNAUTHORIZED";
    return NextResponse.json({ error: message }, { status: message === "FORBIDDEN" ? 403 : 401 });
  }

  if (getAIProvider() === "openrouter-free") {
    const testLimit = await checkPersistentRateLimit("chat:connection-test:openrouter-free", 3, 24 * 60 * 60_000);
    if (!testLimit.allowed) {
      return NextResponse.json({ ok: false, code: "QUOTA_LIMIT", message: "The admin connection check is limited to 3 tries per day so it does not use up the public free AI allowance." }, { status: 429 });
    }
  }

  try {
    const result = await generateAIText({
      systemInstruction: "Return only the words KPink assistant is connected.",
      prompt: "Run a short connection check.",
      maxOutputTokens: 24,
      temperature: 0,
    });
    return NextResponse.json({ ok: true, provider: result.provider, model: result.model });
  } catch (error) {
    const code = isAIRequestError(error) ? error.code : "PROVIDER_ERROR";
    const status = code === "MISSING_KEY" ? 503 : code === "INVALID_KEY" ? 401 : code === "BILLING_REQUIRED" ? 402 : code === "QUOTA_LIMIT" ? 429 : 502;
    return NextResponse.json({ ok: false, provider: getAIProvider(), code, message: safeMessages[code] }, { status });
  }
}
