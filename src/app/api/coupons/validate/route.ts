import { NextResponse } from "next/server";
import { z } from "zod";
import { couponService } from "@/services/coupon.service";

const validateSchema = z.object({
  code: z.string().min(1),
  subtotal: z.number().nonnegative(),
  customerEmail: z.string().email(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = validateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { valid: false, reason: "Invalid request" },
        { status: 400 }
      );
    }
    const result = await couponService.evaluate(
      parsed.data.code,
      parsed.data.subtotal,
      parsed.data.customerEmail
    );
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { valid: false, reason: "Could not validate coupon" },
      { status: 500 }
    );
  }
}
