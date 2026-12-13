export type AIProvider = "openrouter-free" | "gemini" | "missing";
export type AIRequestFailure = "MISSING_KEY" | "INVALID_KEY" | "BILLING_REQUIRED" | "QUOTA_LIMIT" | "MODEL_UNAVAILABLE" | "PROVIDER_ERROR" | "NETWORK_ERROR";

export class AIRequestError extends Error {
  constructor(readonly code: AIRequestFailure) {
    super(code);
    this.name = "AIRequestError";
  }
}

export function getAIProvider(): AIProvider {
  if (process.env.OPENROUTER_API_KEY?.trim()) return "openrouter-free";
  if (process.env.GEMINI_API_KEY?.trim()) return "gemini";
  return "missing";
}

export function isAIRequestError(error: unknown): error is AIRequestError {
  return error instanceof AIRequestError;
}

function configuredGeminiModel() {
  const configured = (process.env.GEMINI_MODEL || "gemini-2.5-flash").trim().replace(/^['"]|['"]$/g, "");
  return /^[a-zA-Z0-9._-]+$/.test(configured) ? configured : "gemini-2.5-flash";
}

export async function generateAIText({
  systemInstruction,
  prompt,
  maxOutputTokens = 280,
  temperature = 0.35,
}: {
  systemInstruction: string;
  prompt: string;
  maxOutputTokens?: number;
  temperature?: number;
}): Promise<{ text: string; model: string; provider: Exclude<AIProvider, "missing"> }> {
  const provider = getAIProvider();
  if (provider === "missing") throw new AIRequestError("MISSING_KEY");
  let response: Response;

  try {
    if (provider === "openrouter-free") {
      // Explicitly use OpenRouter's free-only router. This never falls back to paid models.
      response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY!.trim()}`,
          "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL || "https://kpink-studio.vercel.app",
          "X-Title": "KPink Studio Shopping Assistant",
        },
        signal: AbortSignal.timeout(15_000),
        body: JSON.stringify({
          model: "openrouter/free",
          messages: [
            { role: "system", content: systemInstruction },
            { role: "user", content: prompt },
          ],
          max_tokens: maxOutputTokens,
          temperature,
        }),
      });
    } else {
      const apiKey = process.env.GEMINI_API_KEY?.trim();
      if (!apiKey) throw new AIRequestError("MISSING_KEY");
      response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${configuredGeminiModel()}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        signal: AbortSignal.timeout(15_000),
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens, temperature },
        }),
      });
    }
  } catch (error) {
    if (error instanceof AIRequestError) throw error;
    throw new AIRequestError("NETWORK_ERROR");
  }

  const result = await response.json().catch(() => null);
  if (!response.ok) {
    const providerCode = result?.error?.status;
    const detail = String(result?.error?.message ?? result?.message ?? "").toLowerCase();
    if (response.status === 401 || providerCode === "UNAUTHENTICATED") throw new AIRequestError("INVALID_KEY");
    if (provider === "gemini" && response.status === 403 && (detail.includes("billing") || detail.includes("free tier") || detail.includes("project"))) throw new AIRequestError("BILLING_REQUIRED");
    if (response.status === 402 || response.status === 429 || providerCode === "RESOURCE_EXHAUSTED") throw new AIRequestError("QUOTA_LIMIT");
    if (response.status === 404 || providerCode === "NOT_FOUND") throw new AIRequestError("MODEL_UNAVAILABLE");
    throw new AIRequestError("PROVIDER_ERROR");
  }

  const model = provider === "openrouter-free" ? String(result?.model ?? "openrouter/free") : configuredGeminiModel();
  const rawText = provider === "openrouter-free"
    ? result?.choices?.[0]?.message?.content
    : result?.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text ?? "").join("");
  const text = typeof rawText === "string" ? rawText.trim() : Array.isArray(rawText) ? rawText.map((part: { text?: string }) => part.text ?? "").join("").trim() : "";
  if (!text) throw new AIRequestError("PROVIDER_ERROR");
  return { text, model, provider };
}
