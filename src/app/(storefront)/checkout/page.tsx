"use client";

import { useState } from "react";
import Link from "next/link";
import { useCartStore } from "@/store/cartStore";

export default function CheckoutPage() {
  const { items, giftWrap, giftNote, clearCart } = useCartStore();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Karachi");
  const [placed, setPlaced] = useState(false);

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const delivery = subtotal > 0 ? 250 : 0;
  const total = subtotal + delivery;

  const whatsappText = encodeURIComponent(
    `Assalam-o-Alaikum KPink Studio! I'd like to place an order:\n\n` +
      items
        .map(
          (i) =>
            `• ${i.quantity}x ${i.title}${i.variant ? ` (${i.variant})` : ""} - PKR ${(i.price * i.quantity).toLocaleString()}`
        )
        .join("\n") +
      `\n\nGift Wrap: ${giftWrap ? "Yes" : "No"}` +
      (giftNote ? `\nGift Note: ${giftNote}` : "") +
      `\nTotal (incl. delivery): PKR ${total.toLocaleString()}` +
      `\n\nName: ${name}\nPhone: ${phone}\nAddress: ${address}, ${city}`
  );

  if (placed) {
    return (
      <div className="mx-auto max-w-xl px-6 py-24 text-center">
        <h1 className="font-display text-4xl font-medium text-[var(--maroon)]">
          Thank you, {name}!
        </h1>
        <p className="mt-3 text-sm text-[var(--dark-brown)]/80">
          Your Cash on Delivery request has been received. We&apos;ll confirm on
          WhatsApp shortly.
        </p>
        <Link
          href="/products"
          className="mt-8 inline-block rounded-full bg-[var(--maroon)] px-7 py-3 text-sm font-medium text-[var(--cream)]"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-6 py-24 text-center">
        <h1 className="font-display text-3xl text-[var(--maroon)]">
          Your bag is empty
        </h1>
        <Link
          href="/products"
          className="mt-6 inline-block rounded-full bg-[var(--maroon)] px-7 py-3 text-sm font-medium text-[var(--cream)]"
        >
          Browse Gifts
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-20">
      <h1 className="font-display text-4xl font-medium text-[var(--maroon)]">
        Checkout
      </h1>
      <div className="mt-10 grid gap-10 md:grid-cols-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            clearCart();
            setPlaced(true);
          }}
          className="space-y-4 md:col-span-3"
        >
          <input
            required
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-2xl border border-[var(--gold)]/40 bg-white/80 px-4 py-3 text-sm outline-none focus:border-[var(--maroon)]"
          />
          <input
            required
            placeholder="Phone / WhatsApp Number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-2xl border border-[var(--gold)]/40 bg-white/80 px-4 py-3 text-sm outline-none focus:border-[var(--maroon)]"
          />
          <input
            required
            placeholder="Delivery Address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full rounded-2xl border border-[var(--gold)]/40 bg-white/80 px-4 py-3 text-sm outline-none focus:border-[var(--maroon)]"
          />
          <input
            required
            placeholder="City"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full rounded-2xl border border-[var(--gold)]/40 bg-white/80 px-4 py-3 text-sm outline-none focus:border-[var(--maroon)]"
          />

          <div className="flex flex-wrap gap-3 pt-4">
            <button
              type="submit"
              className="flex-1 rounded-full bg-[var(--maroon)] py-3.5 text-sm font-medium text-[var(--cream)] hover:bg-[var(--burgundy)]"
            >
              Cash on Delivery · PKR {total.toLocaleString()}
            </button>
            <a
              href={`https://wa.me/923000000000?text=${whatsappText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 rounded-full border border-[var(--gold)] bg-[var(--blush-pink)]/60 py-3.5 text-center text-sm font-medium text-[var(--maroon)] hover:bg-[var(--blush-pink)]"
            >
              Order via WhatsApp
            </a>
          </div>
        </form>

        <div className="space-y-3 rounded-3xl border border-[var(--gold)]/30 bg-white/70 p-6 md:col-span-2">
          <h2 className="font-display text-xl text-[var(--maroon)]">Summary</h2>
          {items.map((i) => (
            <div key={`${i.productId}-${i.variant ?? ""}`} className="flex justify-between text-xs">
              <span>
                {i.quantity}x {i.title}
              </span>
              <span>PKR {(i.price * i.quantity).toLocaleString()}</span>
            </div>
          ))}
          <div className="border-t border-[var(--gold)]/25 pt-3 text-xs space-y-1">
            <div className="flex justify-between">
              <span>Delivery</span>
              <span>PKR {delivery}</span>
            </div>
            <div className="flex justify-between text-sm font-semibold text-[var(--maroon)]">
              <span>Total</span>
              <span>PKR {total.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
