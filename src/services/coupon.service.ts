import type { CouponEvaluationResult, ICouponService } from "@/contracts/services";
import { prisma } from "@/lib/db/prisma";

export const couponService: ICouponService = {
  async evaluate(
    rawCode: string,
    subtotal: number,
    customerEmail: string
  ): Promise<CouponEvaluationResult> {
    const code = rawCode.trim().toUpperCase();
    if (!code) {
      return { valid: false, discountAmount: 0, freeDelivery: false, reason: "Empty coupon code" };
    }

    const coupon = await prisma.coupon.findUnique({ where: { code } });
    if (!coupon || !coupon.isActive) {
      return { valid: false, discountAmount: 0, freeDelivery: false, reason: "Invalid or inactive coupon" };
    }

    const now = new Date();
    if (coupon.startsAt && coupon.startsAt > now) {
      return { valid: false, discountAmount: 0, freeDelivery: false, reason: "Coupon is not active yet" };
    }
    if (coupon.expiresAt && coupon.expiresAt < now) {
      return { valid: false, discountAmount: 0, freeDelivery: false, reason: "Coupon has expired" };
    }
    if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
      return { valid: false, discountAmount: 0, freeDelivery: false, reason: "Coupon usage limit reached" };
    }
    if (coupon.minOrderValue && subtotal < Number(coupon.minOrderValue)) {
      return {
        valid: false,
        discountAmount: 0,
        freeDelivery: false,
        reason: `Minimum order of PKR ${Number(coupon.minOrderValue)} required`,
      };
    }

    const customerRedemptions = await prisma.couponRedemption.count({
      where: { couponId: coupon.id, customerEmail: customerEmail.toLowerCase() },
    });
    if (customerRedemptions >= coupon.perCustomerLimit) {
      return {
        valid: false,
        discountAmount: 0,
        freeDelivery: false,
        reason: "You have already used this coupon",
      };
    }

    let discountAmount = 0;
    let freeDelivery = false;

    if (coupon.discountType === "PERCENTAGE") {
      discountAmount = (subtotal * Number(coupon.discountValue)) / 100;
      if (coupon.maxDiscount) {
        discountAmount = Math.min(discountAmount, Number(coupon.maxDiscount));
      }
    } else if (coupon.discountType === "FIXED_AMOUNT") {
      discountAmount = Math.min(subtotal, Number(coupon.discountValue));
    } else if (coupon.discountType === "FREE_DELIVERY") {
      freeDelivery = true;
    }

    return {
      valid: true,
      couponId: coupon.id,
      code: coupon.code,
      discountAmount: Math.round(discountAmount * 100) / 100,
      freeDelivery,
    };
  },

  async listAll() {
    try {
      return await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });
    } catch {
      return [];
    }
  },
};
