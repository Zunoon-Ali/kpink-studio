import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth/session";
import { brandingUpdateSchema } from "@/lib/validation/schemas";
import { brandingService } from "@/services/branding.service";
import { isAiConfigured } from "@/lib/env";
import { getAIProvider } from "@/lib/ai/provider";

export async function GET() {
  try {
    await requireAdminSession(["SUPER_ADMIN", "ADMIN", "CONTENT_MANAGER"]);
    const settings = await brandingService.getSettings();
    return NextResponse.json({ ...settings, aiConfigured: isAiConfigured(), aiProvider: getAIProvider() });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "UNAUTHORIZED";
    return NextResponse.json({ error: msg }, { status: msg === "FORBIDDEN" ? 403 : 401 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await requireAdminSession(["SUPER_ADMIN", "ADMIN"]);
    const body = await req.json();
    const parsed = brandingUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid branding data" },
        { status: 400 }
      );
    }
    const updated = await brandingService.updateSettings(
      parsed.data,
      session.userId
    );
    return NextResponse.json(updated);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "UNAUTHORIZED";
    return NextResponse.json({ error: msg }, { status: msg === "FORBIDDEN" ? 403 : 401 });
  }
}
