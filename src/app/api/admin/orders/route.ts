import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { orderService } from "@/services/order.service";
import nodemailer from "nodemailer";

const updateStatusSchema = z.object({
  orderId: z.string().min(1),
  status: z.enum([
    "PENDING",
    "CONFIRMED",
    "PROCESSING",
    "READY",
    "DISPATCHED",
    "DELIVERED",
    "CANCELLED",
    "RETURNED",
  ]),
  message: z.string().trim().max(1000).optional(),
});

export async function GET() {
  try {
    await requireAdminSession(["SUPER_ADMIN", "ADMIN", "ORDER_MANAGER"]);
    const orders = await prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(orders);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "UNAUTHORIZED";
    return NextResponse.json({ error: msg }, { status: msg === "FORBIDDEN" ? 403 : 401 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await requireAdminSession(["SUPER_ADMIN", "ADMIN", "ORDER_MANAGER"]);
    const body = await req.json();
    const parsed = updateStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid status update" }, { status: 400 });
    }
    const updated = await orderService.updateStatus(
      parsed.data.orderId,
      parsed.data.status,
      session.userId
    );
    if (parsed.data.message) {
      await prisma.order.update({ where: { id: updated.id }, data: { notes: [updated.notes, `Update (${new Date().toLocaleString("en-PK")}): ${parsed.data.message}`].filter(Boolean).join("\n") } });
      const host = process.env.SMTP_HOST, user = process.env.SMTP_USER, pass = process.env.SMTP_PASSWORD;
      if (host && user && pass) {
        const port = Number(process.env.SMTP_PORT || 587);
        const transporter = nodemailer.createTransport({ host, port, secure: process.env.SMTP_SECURE === "true" || port === 465, auth: { user, pass } });
        try { await transporter.sendMail({ from: process.env.SMTP_FROM || user, to: updated.customerEmail, subject: `KPink Studio order ${updated.orderNumber}: ${parsed.data.status}`, text: `Hello ${updated.customerName},\n\n${parsed.data.message}\n\nOrder: ${updated.orderNumber}\nStatus: ${parsed.data.status}\n\nKPink Studio` }); }
        catch (error) { console.error("Order status email delivery failed", error instanceof Error ? error.message : "Unknown error"); }
        finally { transporter.close(); }
      }
    }
    return NextResponse.json(updated);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "UNAUTHORIZED";
    return NextResponse.json({ error: msg }, { status: msg === "FORBIDDEN" ? 403 : 401 });
  }
}
