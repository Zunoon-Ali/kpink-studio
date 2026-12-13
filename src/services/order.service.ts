import crypto from "crypto";
import type { Order, OrderItem, OrderStatus } from "@prisma/client";
import type { CreateOrderInput, IOrderService } from "@/contracts/services";
import { prisma } from "@/lib/db/prisma";
import { couponService } from "@/services/coupon.service";
import { recordAuditLog } from "@/lib/security/audit";


function generateOrderNumber(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const rand = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `KP-${datePart}-${rand}`;
}

export const orderService: IOrderService = {
  async createOrder(input: CreateOrderInput): Promise<Order & { items: OrderItem[] }> {
    if (input.idempotencyKey) {
      const existing = await prisma.order.findUnique({
        where: { idempotencyKey: input.idempotencyKey },
        include: { items: true },
      });
      if (existing) return existing;
    }

    return prisma.$transaction(async (tx) => {
      let subtotal = 0;
      const orderItemsData: Array<{
        productId: string;
        variantId: string | null;
        productTitle: string;
        sku: string;
        variantName: string | null;
        customization: string | null;
        unitPrice: number;
        quantity: number;
        lineTotal: number;
      }> = [];

      for (const item of input.items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
          include: { variants: true },
        });
        if (!product) {
          throw new Error(`Product not found: ${item.productId}`);
        }
        if (
          product.status !== "PUBLISHED" &&
          product.status !== "MADE_TO_ORDER"
        ) {
          throw new Error(`Product "${product.title}" is not available for purchase`);
        }

        const variant = item.variantId
          ? product.variants.find((v) => v.id === item.variantId)
          : null;

        if (product.status === "PUBLISHED") {
          const availableQty = variant ? variant.inventoryQty : product.inventoryQty;
          // Accept made-to-order requests when the recorded stock is low; decrement only known stock.
          if (availableQty >= item.quantity) {
            if (variant) {
              await tx.productVariant.update({
                where: { id: variant.id },
                data: { inventoryQty: { decrement: item.quantity } },
              });
            } else {
              await tx.product.update({
                where: { id: product.id },
                data: { inventoryQty: { decrement: item.quantity } },
              });
            }
          }
        }

        if (product.salePrice == null && product.basePrice == null) {
          throw new Error(`Product "${product.title}" does not have a price yet`);
        }
        const base = Number(product.salePrice ?? product.basePrice);
        const delta = variant ? Number(variant.priceDelta) : 0;
        const unitPrice = Math.max(0, base + delta);
        const lineTotal = Math.round(unitPrice * item.quantity * 100) / 100;
        subtotal += lineTotal;

        orderItemsData.push({
          productId: product.id,
          variantId: variant?.id ?? null,
          productTitle: product.title,
          sku: variant?.sku ?? product.sku,
          variantName: variant?.name ?? null,
          customization: item.customization ?? null,
          unitPrice,
          quantity: item.quantity,
          lineTotal,
        });
      }

      let discountAmount = 0;
      let couponId: string | null = null;

      if (input.couponCode) {
        const evalResult = await couponService.evaluate(
          input.couponCode,
          subtotal,
          input.customerEmail
        );
        if (!evalResult.valid) {
          throw new Error(evalResult.reason || "Invalid coupon");
        }
        discountAmount = evalResult.discountAmount;
        couponId = evalResult.couponId ?? null;
      }

      // Delivery is quoted over WhatsApp after the destination is confirmed.
      const deliveryFee = 0;
      const total = Math.max(0, Math.round((subtotal - discountAmount + deliveryFee) * 100) / 100);

      const order = await tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          idempotencyKey: input.idempotencyKey,
          customerName: input.customerName,
          customerEmail: input.customerEmail.toLowerCase(),
          customerPhone: input.customerPhone,
          shippingAddress: input.shippingAddress,
          city: input.city,
          notes:
            [
              input.notes?.trim(),
              input.hearAboutUs
                ? `Heard about us via: ${input.hearAboutUs}`
                : null,
            ]
              .filter(Boolean)
              .join("\n") || null,
          subtotal,
          discountAmount,
          deliveryFee,
          total,
          paymentMethod: input.paymentMethod ?? "COD",
          couponId,
          items: { create: orderItemsData },
        },
        include: { items: true },
      });

      if (couponId) {
        await tx.coupon.update({
          where: { id: couponId },
          data: { usedCount: { increment: 1 } },
        });
        await tx.couponRedemption.create({
          data: {
            couponId,
            orderId: order.id,
            customerEmail: input.customerEmail.toLowerCase(),
            discountAmt: discountAmount,
          },
        });
      }

      return order;
    });
  },

  async trackOrder(orderNumber: string, customerEmail: string): Promise<Order | null> {
    return prisma.order.findFirst({
      where: {
        orderNumber: orderNumber.trim().toUpperCase(),
        customerEmail: customerEmail.trim().toLowerCase(),
      },
      include: { items: true },
    });
  },

  async updateStatus(
    orderId: string,
    status: OrderStatus,
    actorId: string
  ): Promise<Order> {
    const updated = await prisma.order.update({
      where: { id: orderId },
      data: { orderStatus: status },
    });
    await recordAuditLog({
      userId: actorId,
      action: "UPDATE_ORDER_STATUS",
      entity: "Order",
      entityId: orderId,
      details: { status },
    });
    return updated;
  },
};
