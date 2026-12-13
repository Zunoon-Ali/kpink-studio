import nodemailer from "nodemailer";
import type { Order, OrderItem } from "@prisma/client";

export async function sendOrderConfirmation(order: Order & { items: OrderItem[] }): Promise<boolean> {
  const { SMTP_HOST: host, SMTP_USER: user, SMTP_PASSWORD: pass } = process.env;
  if (!host || !user || !pass) return false;
  const port = Number(process.env.SMTP_PORT || 587);
  const transporter = nodemailer.createTransport({ host, port, secure: process.env.SMTP_SECURE === "true" || port === 465, auth: { user, pass } });
  const itemLines = order.items.map((item) => `${item.quantity} x ${item.productTitle}${item.variantName ? ` (${item.variantName})` : ""} — PKR ${Number(item.lineTotal).toLocaleString("en-PK")}`).join("\n");
  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || user,
      to: order.customerEmail,
      subject: `We received your KPink Studio order ${order.orderNumber}`,
      text: `Hello ${order.customerName},\n\nThank you for your handmade order request. Gajra is ready within 2 working days. We will confirm preparation time for other products, your delivery estimate, and the delivery charge for your destination on WhatsApp. Urgent requests depend on availability and may have additional charges; we will confirm these with you first.\n\n${itemLines}\n\nProduct subtotal: PKR ${Number(order.subtotal).toLocaleString("en-PK")}\nDelivery charge: To be confirmed on WhatsApp based on your location.\n\nDeliver to: ${order.shippingAddress}, ${order.city}\nOrder reference: ${order.orderNumber}\n\nKPink Studio`,
    });
    return true;
  } catch (error) {
    console.error("Customer order email failed", error instanceof Error ? error.message : "Unknown error");
    return false;
  } finally {
    transporter.close();
  }
}
