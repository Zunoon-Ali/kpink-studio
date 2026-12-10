import { NextResponse } from "next/server";
import { createOrderSchema } from "@/lib/validation/schemas";
import { orderService } from "@/services/order.service";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { recordAuditLog } from "@/lib/security/audit";
import { sendOrderConfirmation } from "@/lib/email/orders";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  if (!checkRateLimit(`order:${ip}`, 10, 60_000).allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid order data" },
        { status: 400 }
      );
    }

    const order = await orderService.createOrder(parsed.data);
    await recordAuditLog({ action: "NEW_CUSTOMER_ORDER", entity: "Order", entityId: order.id, details: { orderNumber: order.orderNumber, total: Number(order.total), itemCount: order.items.length } });
    const emailSent = await sendOrderConfirmation(order);
    const lines = order.items.map((item) => `• ${item.quantity} × ${item.productTitle}${item.variantName ? ` (${item.variantName})` : ""} — PKR ${Number(item.lineTotal).toLocaleString("en-PK")}`).join("\n");
    const whatsappText = encodeURIComponent(`Assalam-o-Alaikum KPink Studio, I have placed order ${order.orderNumber}.\n\n${lines}\n\nSubtotal: PKR ${Number(order.subtotal).toLocaleString("en-PK")}\nDelivery: PKR ${Number(order.deliveryFee).toLocaleString("en-PK")}\nTotal: PKR ${Number(order.total).toLocaleString("en-PK")}\n\nCustomer: ${order.customerName}\nEmail: ${order.customerEmail}\nPhone / WhatsApp: ${order.customerPhone}\nDelivery address: ${order.shippingAddress}, ${order.city}${order.notes ? `\nNotes: ${order.notes}` : ""}`);
    return NextResponse.json(
      { orderNumber: order.orderNumber, total: Number(order.total), deliveryFee: Number(order.deliveryFee), emailSent, whatsappUrl: `https://wa.me/923333183167?text=${whatsappText}` },
      { status: 201 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Order creation failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
