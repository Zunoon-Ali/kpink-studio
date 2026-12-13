import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/session";
import { generateGeminiText, isGeminiRequestError } from "@/lib/ai/gemini";

const safeMessages: Record<string, string> = {
  MISSING_KEY: "GEMINI_API_KEY is missing from this deployment's server environment.",
  INVALID_KEY: "Google rejected the API key. Verify the key in Vercel and redeploy.",
  BILLING_REQUIRED: "Google reports billing is required or enabled Gemini usage is unavailable for this project. Check the Google AI Studio billing page for the API-key project.",
  QUOTA_LIMIT: "The Gemini project has reached its current request quota. Check its quota and billing settings.",
  MODEL_UNAVAILABLE: "The configured Gemini model is unavailable for this API project. Check GEMINI_MODEL and the model's access.",
  PROVIDER_ERROR: "Gemini returned an unexpected response. Check the Google AI Studio project and deployment logs.",
  NETWORK_ERROR: "The server could not reach Gemini. Check outbound network access and try again.",
};

export async function POST() {
  try {
    await requireAdminSession(["SUPER_ADMIN", "ADMIN"]);
  } catch (error) {
    const message = error instanceof Error ? error.message : "UNAUTHORIZED";
    return NextResponse.json({ error: message }, { status: message === "FORBIDDEN" ? 403 : 401 });
  }

  try {
    const result = await generateGeminiText({
      systemInstruction: "Return only the words KPink assistant is connected.",
      prompt: "Run a short connection check.",
      maxOutputTokens: 24,
      temperature: 0,
    });
    return NextResponse.json({ ok: true, model: result.model });
  } catch (error) {
    const code = isGeminiRequestError(error) ? error.code : "PROVIDER_ERROR";
    const status = code === "MISSING_KEY" ? 503 : code === "INVALID_KEY" ? 401 : code === "BILLING_REQUIRED" ? 402 : code === "QUOTA_LIMIT" ? 429 : 502;
    return NextResponse.json({ ok: false, code, message: safeMessages[code] }, { status });
  }
}
