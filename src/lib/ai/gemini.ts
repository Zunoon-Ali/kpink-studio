export type GeminiFailure = "MISSING_KEY" | "INVALID_KEY" | "BILLING_REQUIRED" | "QUOTA_LIMIT" | "MODEL_UNAVAILABLE" | "PROVIDER_ERROR" | "NETWORK_ERROR";

export class GeminiRequestError extends Error {
  constructor(readonly code: GeminiFailure) {
    super(code);
    this.name = "GeminiRequestError";
  }
}

export function configuredGeminiModel() {
  const configured = (process.env.GEMINI_MODEL || "gemini-2.5-flash").trim().replace(/^['"]|['"]$/g, "");
  return /^[a-zA-Z0-9._-]+$/.test(configured) ? configured : "gemini-2.5-flash";
}

export async function generateGeminiText({
  systemInstruction,
  prompt,
  maxOutputTokens = 280,
  temperature = 0.35,
}: {
  systemInstruction: string;
  prompt: string;
  maxOutputTokens?: number;
  temperature?: number;
}): Promise<{ text: string; model: string }> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) throw new GeminiRequestError("MISSING_KEY");
  const model = configuredGeminiModel();
  let response: Response;
  try {
    response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      signal: AbortSignal.timeout(15_000),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { maxOutputTokens, temperature },
      }),
    });
  } catch {
    throw new GeminiRequestError("NETWORK_ERROR");
  }

  const result = await response.json().catch(() => null);
  if (!response.ok) {
    const code = result?.error?.status;
    const detail = String(result?.error?.message ?? "").toLowerCase();
    if (response.status === 401 || code === "UNAUTHENTICATED") throw new GeminiRequestError("INVALID_KEY");
    if (response.status === 403 && (detail.includes("billing") || detail.includes("free tier") || detail.includes("project"))) throw new GeminiRequestError("BILLING_REQUIRED");
    if (response.status === 429 || code === "RESOURCE_EXHAUSTED") throw new GeminiRequestError("QUOTA_LIMIT");
    if (response.status === 404 || code === "NOT_FOUND") throw new GeminiRequestError("MODEL_UNAVAILABLE");
    throw new GeminiRequestError("PROVIDER_ERROR");
  }

  const text = result?.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text ?? "").join("").trim();
  if (!text) throw new GeminiRequestError("PROVIDER_ERROR");
  return { text, model };
}

export function isGeminiRequestError(error: unknown): error is GeminiRequestError {
  return error instanceof GeminiRequestError;
}
