"use client";

import Link from "next/link";
import { Suspense } from "react";
import Image from "next/image";
import { ArrowRight, Lock, Minus, Plus, Trash2 } from "lucide-react";
import { useCartStore } from "@/store/cartStore";

export default function CartPage() {
  return <Suspense fallback={<div className="mx-auto max-w-3xl px-4 py-24 text-center text-sm text-[var(--kp-text)]/60">Loading your bag…</div>}><CartContents /></Suspense>;
}

function CartContents() {
  const { items, updateQty, removeItem } = useCartStore();
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--kp-soft-pink)]/60">
          <span className="font-serif-display text-2xl text-[var(--kp-accent)]">
            kp
          </span>
        </div>
        <h1 className="mt-6 font-serif-display text-3xl font-semibold">
          Your Cart is Empty
        </h1>
        <p className="mt-2 text-sm text-[var(--kp-text)]/70">
          Explore our handmade floral creations and personalized gifts.
        </p>
        <Link
          href="/products"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-[var(--kp-accent)] px-7 py-3 text-sm font-semibold text-white"
        >
          Browse Products <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--kp-accent)]">
          Your selections
        </span>
        <h1 className="mt-1 font-serif-display text-3xl font-semibold sm:text-4xl">
          Shopping Cart
        </h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {items.map((item) => (
            <div
                key={`${item.productId}-${item.variant ?? "base"}-${item.personalization ?? ""}`}
              className="flex items-center gap-4 rounded-[1.75rem] border border-[var(--kp-soft-pink)] bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5"
            >
              <Link
                href={`/products/${item.slug}`}
                className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-[var(--kp-cream)] sm:h-24 sm:w-24"
              >
                {item.image ? (
                  <Image src={item.image} alt={item.title} fill sizes="96px" unoptimized className="object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[10px] uppercase tracking-widest text-[var(--kp-accent)]/60">
                    KP
                  </div>
                )}
              </Link>

              <div className="min-w-0 flex-1">
                <Link
                  href={`/products/${item.slug}`}
                  className="font-serif-display text-base font-semibold text-[var(--kp-text)] hover:text-[var(--kp-accent)] sm:text-lg"
                >
                  {item.title}
                </Link>
                {item.variant && (
                  <p className="mt-0.5 text-xs text-[var(--kp-text)]/70">
                    Variant: {item.variant}
                  </p>
                )}
                {item.personalization && (
                  <p className="mt-0.5 text-xs text-[var(--kp-accent)]">
                    Note: {item.personalization}
                  </p>
                )}
                <p className="mt-1.5 text-sm font-semibold text-[var(--kp-text)]">
                  PKR {(item.price * item.quantity).toLocaleString()}
                  <span className="ml-1.5 text-xs font-normal text-[var(--kp-text)]/60">
                    ({item.quantity} × PKR {item.price.toLocaleString()})
                  </span>
                </p>
              </div>

              <div className="flex flex-col items-end gap-3">
                <div className="flex items-center gap-1 rounded-full border border-[var(--kp-soft-pink)] bg-[var(--kp-bg)] p-1">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() =>
                        updateQty(
                        item.productId,
                        item.variant,
                        item.quantity - 1
                      )
                    }
                    className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--kp-text)]/70 transition-colors hover:bg-[var(--kp-soft-pink)] hover:text-[var(--kp-accent)]"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-7 text-center text-sm font-semibold">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() =>
                      updateQty(
                        item.productId,
                        item.variant,
                        item.quantity + 1
                      )
                    }
                    className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--kp-text)]/70 transition-colors hover:bg-[var(--kp-soft-pink)] hover:text-[var(--kp-accent)]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.productId, item.variant)}
                  aria-label="Remove item"
                  className="flex items-center gap-1 text-xs font-medium text-[var(--kp-text)]/50 transition-colors hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        <div>
          <div className="sticky top-24 rounded-[1.75rem] border border-[var(--kp-soft-pink)] bg-[var(--kp-cream)] p-6">
            <h2 className="font-serif-display text-xl font-semibold">
              Order Summary
            </h2>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between text-[var(--kp-text)]/80">
                <span>Items in cart</span>
                <span>{items.reduce((a, i) => a + i.quantity, 0)}</span>
              </div>
              <div className="flex justify-between text-[var(--kp-text)]/80">
                <span>Delivery</span>
                <span className="max-w-36 text-right text-xs text-[var(--kp-text)]/60">Quoted on WhatsApp by location</span>
              </div>
              <div className="flex justify-between border-t border-[var(--kp-soft-pink)] pt-3 text-base font-bold text-[var(--kp-text)]">
                <span>Product subtotal</span>
                <span>PKR {subtotal.toLocaleString()}</span>
              </div>
            </div>
            <Link
              href="/checkout"
              className="mt-5 flex items-center justify-center gap-2 rounded-full bg-[var(--kp-accent)] py-3.5 text-sm font-semibold text-white shadow-md transition-transform hover:scale-[1.01]"
            >
              <Lock className="h-4 w-4" /> Proceed to Checkout
            </Link>
            <p className="mt-3 text-center text-[11px] text-[var(--kp-text)]/60">
              Cash on Delivery · No advance payment
            </p>
            <Link
              href="/products"
              className="mt-3 block text-center text-xs font-medium text-[var(--kp-accent)] hover:underline"
            >
              ← Continue shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
