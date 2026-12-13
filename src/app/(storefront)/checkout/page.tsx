"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useCartStore } from "@/store/cartStore";

type PlacedOrder = { orderNumber: string; total: number; deliveryFee: number; emailSent: boolean; whatsappUrl: string };
const fieldClass = "w-full rounded-2xl border border-[var(--gold)]/40 bg-white/90 px-4 py-3 text-sm outline-none focus:border-[var(--maroon)]";

export default function CheckoutPage() {
  const { items, giftWrap, giftNote, clearCart } = useCartStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Karachi");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [placed, setPlaced] = useState<PlacedOrder | null>(null);
  const idempotencyKey = useRef<string | null>(null);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const total = subtotal;

  async function submitOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !items.length) return;
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotencyKey: idempotencyKey.current ?? (idempotencyKey.current = crypto.randomUUID()), customerName: name.trim(), customerEmail: email.trim(), customerPhone: phone.trim(),
          shippingAddress: address.trim(), city: city.trim() || "Karachi", paymentMethod: "COD",
          notes: [giftWrap ? "Complimentary gift wrapping requested." : "No gift wrap.", giftNote.trim() ? `Gift message: ${giftNote.trim()}` : ""].filter(Boolean).join(" "),
          items: items.map((item) => ({ productId: item.productId, variantId: item.variantId ?? null, quantity: item.quantity, customization: [item.variant, item.personalization].filter(Boolean).join(" · ") || null })),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "We couldn't place the order. Please review your details and try again.");
      setPlaced(result);
      clearCart();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Order failed. Please try again.");
    } finally { setBusy(false); }
  }

  if (placed) return (
    <div className="mx-auto max-w-xl px-6 py-24 text-center">
      <p className="text-xs font-semibold uppercase tracking-[.2em] text-[var(--gold)]">Order received</p>
      <h1 className="mt-3 font-display text-4xl font-medium text-[var(--maroon)]">Thank you, {name}!</h1>
      <p className="mt-3 text-sm text-[var(--dark-brown)]/80">Your order <strong>{placed.orderNumber}</strong> is saved. Gajra preparation takes 2 working days. We’ll confirm other completion and delivery estimates with you on WhatsApp.</p>
      <p className="mt-3 text-xs text-[var(--dark-brown)]/65">{placed.emailSent ? `Confirmation sent to ${email}.` : `Email confirmation could not be sent; please keep order ${placed.orderNumber} for reference.`}</p>
      <a href={placed.whatsappUrl} target="_blank" rel="noopener noreferrer" className="mt-7 inline-flex rounded-full bg-[#187b55] px-7 py-3 text-sm font-semibold text-white">Send order details to KPink on WhatsApp</a>
      <p className="mt-3 text-xs text-[var(--dark-brown)]/60">Product subtotal: PKR {placed.total.toLocaleString("en-PK")} · Delivery will be quoted on WhatsApp after checking your location. Urgent requests may have extra charges, confirmed with you first.</p>
      <Link href="/products" className="mt-6 inline-block text-sm text-[var(--maroon)] underline">Continue shopping</Link>
    </div>
  );

  if (!items.length) return <div className="mx-auto max-w-xl px-6 py-24 text-center"><h1 className="font-display text-3xl text-[var(--maroon)]">Your bag is empty</h1><Link href="/products" className="mt-6 inline-block rounded-full bg-[var(--maroon)] px-7 py-3 text-sm text-[var(--cream)]">Browse Gifts</Link></div>;

  return <div className="mx-auto max-w-5xl px-6 py-14 sm:py-20">
    <h1 className="font-display text-4xl font-medium text-[var(--maroon)]">Checkout</h1>
    <p className="mt-2 text-sm text-[var(--dark-brown)]/70">We’ll save your order and confirm made-to-order details with you. Gajra is ready within 2 working days; other preparation and delivery estimates are confirmed on WhatsApp. Urgent requests may have extra charges.</p>
    <div className="mt-8 grid gap-8 md:grid-cols-5">
      <form onSubmit={submitOrder} className="space-y-3 md:col-span-3">
        <input required minLength={2} maxLength={120} autoComplete="name" placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} className={fieldClass}/>
        <input required type="email" autoComplete="email" placeholder="Email for order confirmation" value={email} onChange={(e) => setEmail(e.target.value)} className={fieldClass}/>
        <input required type="tel" minLength={7} maxLength={30} autoComplete="tel" placeholder="Phone / WhatsApp number" value={phone} onChange={(e) => setPhone(e.target.value)} className={fieldClass}/>
        <textarea required minLength={5} maxLength={500} autoComplete="street-address" placeholder="Full delivery address" rows={3} value={address} onChange={(e) => setAddress(e.target.value)} className={fieldClass}/>
        <input required minLength={2} maxLength={80} autoComplete="address-level2" placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} className={fieldClass}/>
        {error && <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        <button disabled={busy} className="w-full rounded-full bg-[var(--maroon)] py-3.5 text-sm font-semibold text-[var(--cream)] hover:bg-[var(--burgundy)] disabled:opacity-60">{busy ? "Saving your order…" : `Place Cash on Delivery order · PKR ${total.toLocaleString("en-PK")}`}</button>
        <p className="text-center text-xs text-[var(--dark-brown)]/60">After placing your order, you can send the complete order summary to WhatsApp.</p>
      </form>
      <aside className="space-y-3 rounded-3xl border border-[var(--gold)]/30 bg-white/80 p-6 md:col-span-2">
        <h2 className="font-display text-xl text-[var(--maroon)]">Order summary</h2>
        {items.map((item) => <div key={`${item.productId}-${item.variant ?? ""}`} className="flex justify-between gap-3 text-xs"><span>{item.quantity} × {item.title}{item.variant ? ` · ${item.variant}` : ""}</span><span>PKR {(item.price * item.quantity).toLocaleString("en-PK")}</span></div>)}
        {giftWrap && <p className="text-xs text-[var(--dark-brown)]/70">Complimentary gift wrap included</p>}
        <div className="space-y-2 border-t border-[var(--gold)]/25 pt-3 text-sm"><div className="flex justify-between font-semibold text-[var(--maroon)]"><span>Product subtotal</span><span>PKR {total.toLocaleString("en-PK")}</span></div><p className="text-xs leading-relaxed text-[var(--dark-brown)]/65">Delivery is not charged here. We’ll confirm its cost on WhatsApp after checking your delivery location.</p></div>
      </aside>
    </div>
  </div>;
}
