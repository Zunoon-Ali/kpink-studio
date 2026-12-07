import { describe, expect, it } from "vitest";
import { createOrderSchema, couponInputSchema } from "../../src/lib/validation/schemas";
import { checkRateLimit } from "../../src/lib/security/rate-limit";

describe("Validation & Security", () => {
  it("rejects empty cart in order creation", () => {
    const res = createOrderSchema.safeParse({
      customerName: "Ayesha",
      customerEmail: "ayesha@example.com",
      customerPhone: "03001234567",
      shippingAddress: "Clifton Block 4",
      city: "Karachi",
      items: [],
    });
    expect(res.success).toBe(false);
  });

  it("normalizes coupon codes to uppercase", () => {
    const res = couponInputSchema.safeParse({
      code: " kpink10 ",
      discountType: "PERCENTAGE",
      discountValue: 10,
    });
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.code).toBe("KPINK10");
    }
  });

  it("enforces sliding-window rate limit", () => {
    const key = `test:${Date.now()}`;
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(false);
  });
});
