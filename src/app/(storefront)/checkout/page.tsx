"use client";

import { useState } from "react";
import Image from "next/image";
import { useCart } from "@/providers/CartProvider";
import Link from "next/link";
import { Lock, PackageCheck, Truck } from "lucide-react";

const REFERRAL_OPTIONS = [
  "Instagram",
  "TikTok",
  "Facebook",
  "Google Search",
  "Friend / Family",
  "WhatsApp",
  "Other",
];

const inputCls =
  "w-full rounded-2xl border border-[var(--kp-soft-pink)] bg-white px-4 py-3 text-sm text-[var(--kp-text)] outline-none transition-colors placeholder:text-[var(--kp-text)]/40 focus:border-[var(--kp-accent)] focus:ring-2 focus:ring-[var(--kp-soft-pink)]";

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--kp-text)]/70">
        {label} {required && <span className="text-[var(--kp-accent)]">*</span>}
      </span>
      {children}
    </label>
  );
}

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [city, setCity] = useState("Karachi");
  const [hearAboutUs, setHearAboutUs] = useState("");
  const [notes, setNotes] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [discountAmount, setDiscountAmount] = useState(0);
  const [freeDelivery, setFreeDelivery] = useState(false);
  const [couponMessage, setCouponMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [orderNumber, setOrderNumber] = useState<string | null>(null);

  const deliveryFee = freeDelivery ? 0 : 250;
  const total = Math.max(0, subtotal - discountAmount + deliveryFee);

  async function applyCoupon() {
    setCouponMessage("");
    const res = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: couponCode,
        subtotal,
        customerEmail: customerEmail || "guest@example.com",
      }),
    });
    const data = await res.json();
    if (data.valid) {
      setDiscountAmount(data.discountAmount);
      setFreeDelivery(data.freeDelivery);
      setCouponMessage(`Applied ${data.code}!`);
    } else {
      setDiscountAmount(0);
      setFreeDelivery(false);
      setCouponMessage(data.reason || "Invalid coupon");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress,
          city,
          hearAboutUs: hearAboutUs || undefined,
          notes,
          couponCode: couponCode.trim() || undefined,
          paymentMethod: "COD",
          items: items.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            quantity: i.quantity,
            customization: i.customization,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not place order");
        return;
      }
      setOrderNumber(data.orderNumber);
      clearCart();
    } catch {
      setError("Network error while placing order");
    } finally {
      setSubmitting(false);
    }
  }

  if (orderNumber) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--kp-soft-pink)]">
          <PackageCheck className="h-8 w-8 text-[var(--kp-accent)]" />
        </div>
        <h1 className="mt-6 font-serif-display text-3xl font-semibold text-[var(--kp-text)]">
          Thank You for Your Order!
        </h1>
        <p className="mt-3 text-sm text-[var(--kp-text)]/70">
          Your order reference number is:
        </p>
        <p className="mt-2 inline-block rounded-full bg-[var(--kp-soft-pink)]/60 px-5 py-2 font-mono text-xl font-bold tracking-wide text-[var(--kp-accent)]">
          {orderNumber}
        </p>
        <p className="mx-auto mt-4 max-w-sm text-xs leading-relaxed text-[var(--kp-text)]/60">
          We&apos;ll confirm your order shortly. Pay cash on delivery — no
          advance payment needed.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/order-tracking"
            className="inline-block rounded-full bg-[var(--kp-accent)] px-7 py-3 text-sm font-semibold text-white"
          >
            Track Your Order
          </Link>
          <Link
            href="/products"
            className="inline-block rounded-full border border-[var(--kp-soft-pink)] bg-white px-7 py-3 text-sm font-medium text-[var(--kp-text)]"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <p className="font-serif-display text-2xl font-semibold">
          Your cart is empty
        </p>
        <p className="mt-2 text-sm text-[var(--kp-text)]/70">
          Add something beautiful before checking out.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-block rounded-full bg-[var(--kp-accent)] px-7 py-3 text-sm font-semibold text-white"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--kp-accent)]">
          Almost there
        </span>
        <h1 className="mt-1 font-serif-display text-3xl font-semibold sm:text-4xl">
          Checkout
        </h1>
        <p className="mt-2 text-sm text-[var(--kp-text)]/70">
          Guest checkout — just share your delivery details. Pay cash on
          delivery.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-5">
        <div className="space-y-8 lg:col-span-3">
          <section className="rounded-[2rem] border border-[var(--kp-soft-pink)] bg-white p-6 shadow-sm sm:p-8">
            <h2 className="font-serif-display text-xl font-semibold">
              Contact &amp; Delivery
            </h2>
            <div className="mt-5 space-y-4">
              <Field label="Full Name" required>
                <input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Ayesha Khan"
                  className={inputCls}
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Email Address" required>
                  <input
                    required
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={inputCls}
                  />
                </Field>
                <Field label="Phone / WhatsApp" required>
                  <input
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="03xx xxxxxxx"
                    className={inputCls}
                  />
                </Field>
              </div>
              <Field label="Shipping Address" required>
                <input
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="House / street / area"
                  className={inputCls}
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="City" required>
                  <input
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className={inputCls}
                  />
                </Field>
                <Field label="How did you hear about us?">
                  <select
                    value={hearAboutUs}
                    onChange={(e) => setHearAboutUs(e.target.value)}
                    className={inputCls}
                  >
                    <option value="">Select an option</option>
                    {REFERRAL_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              <Field label="Order Notes (optional)">
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  placeholder="Gift message, delivery instructions, etc."
                  className={inputCls}
                />
              </Field>
            </div>
          </section>
        </div>

        <div className="lg:col-span-2">
          <div className="sticky top-24 space-y-6">
            <section className="rounded-[2rem] border border-[var(--kp-soft-pink)] bg-white p-6 shadow-sm">
              <h2 className="font-serif-display text-xl font-semibold">
                Order Summary
              </h2>
              <ul className="mt-4 space-y-3">
                {items.map((item) => (
                  <li
                    key={`${item.productId}-${item.variantId ?? "base"}-${item.customization ?? ""}`}
                    className="flex items-center gap-3"
                  >
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[var(--kp-cream)]">
                      {item.imageUrl ? (
                        <Image src={item.imageUrl} alt={item.title} fill sizes="56px" unoptimized className="object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[10px] uppercase tracking-widest text-[var(--kp-accent)]/60">
                          KP
                        </div>
                      )}
                      <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--kp-accent)] text-[10px] font-bold text-white">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[var(--kp-text)]">
                        {item.title}
                      </p>
                      {item.variantName && (
                        <p className="truncate text-xs text-[var(--kp-text)]/60">
                          {item.variantName}
                        </p>
                      )}
                    </div>
                    <span className="text-sm font-semibold">
                      PKR {(item.price * item.quantity).toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 border-t border-[var(--kp-soft-pink)] pt-4">
                <div className="flex gap-2">
                  <input
                    placeholder="Coupon code"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="flex-1 rounded-full border border-[var(--kp-soft-pink)] bg-white px-4 py-2 text-xs outline-none focus:border-[var(--kp-accent)]"
                  />
                  <button
                    type="button"
                    onClick={applyCoupon}
                    className="rounded-full bg-[var(--kp-soft-pink)]/70 px-4 py-2 text-xs font-semibold text-[var(--kp-text)] transition-colors hover:bg-[var(--kp-accent)] hover:text-white"
                  >
                    Apply
                  </button>
                </div>
                {couponMessage && (
                  <p className="mt-2 text-xs font-medium text-[var(--kp-accent)]">
                    {couponMessage}
                  </p>
                )}
              </div>

              <div className="mt-5 space-y-2 border-t border-[var(--kp-soft-pink)] pt-4 text-sm">
                <div className="flex justify-between text-[var(--kp-text)]/80">
                  <span>Subtotal</span>
                  <span>PKR {subtotal.toLocaleString()}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between font-medium text-[var(--kp-accent)]">
                    <span>Discount</span>
                    <span>- PKR {discountAmount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between text-[var(--kp-text)]/80">
                  <span>Delivery</span>
                  <span>{deliveryFee === 0 ? "Free" : `PKR ${deliveryFee}`}</span>
                </div>
                <div className="flex justify-between border-t border-[var(--kp-soft-pink)] pt-3 text-base font-bold text-[var(--kp-text)]">
                  <span>Total</span>
                  <span>PKR {total.toLocaleString()}</span>
                </div>
                <p className="pt-1 text-right text-[11px] text-[var(--kp-text)]/50">
                  Cash on Delivery (COD)
                </p>
              </div>

              {error && (
                <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--kp-accent)] py-3.5 text-sm font-semibold text-white shadow-md transition-transform hover:scale-[1.01] disabled:opacity-50"
              >
                <Lock className="h-4 w-4" />
                {submitting ? "Placing Order..." : "Place Order · Pay on Delivery"}
              </button>

              <div className="mt-4 flex items-center justify-center gap-4 text-[11px] text-[var(--kp-text)]/60">
                <span className="flex items-center gap-1">
                  <Truck className="h-3.5 w-3.5" /> Fast delivery
                </span>
                <span className="flex items-center gap-1">
                  <PackageCheck className="h-3.5 w-3.5" /> Handmade to order
                </span>
              </div>
            </section>
          </div>
        </div>
      </form>
    </div>
  );
}
