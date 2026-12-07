"use client";

import Link from "next/link";
import { Flower2, Minus, Plus, Trash2, X } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { SafeImage } from "@/components/ui/SafeImage";

export function CartDrawer() {
  const {
    items,
    isOpen,
    giftWrap,
    giftNote,
    toastMessage,
    closeDrawer,
    updateQty,
    removeItem,
    setGiftWrap,
    setGiftNote,
  } = useCartStore();

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);

  return (
    <>
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[var(--gold)] bg-[var(--maroon)] px-5 py-2.5 text-xs font-medium text-[var(--cream)] shadow-xl"
        >
          <Flower2 className="h-4 w-4 text-[var(--blush-pink)]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            onClick={closeDrawer}
            className="fixed inset-0 bg-[var(--black)]/50 backdrop-blur-xs"
            aria-hidden="true"
          />

          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
            className="relative z-10 flex h-full w-full max-w-md flex-col bg-[var(--cream)] text-[var(--dark-brown)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--gold)]/30 px-6 py-5">
              <h2 className="font-display text-2xl font-medium text-[var(--maroon)]">
                Your Gift Bag
              </h2>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close bag"
                className="rounded-full p-2 hover:bg-[var(--blush-pink)]/40"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-6">
              {items.length === 0 ? (
                <div className="py-16 text-center">
                  <Flower2 className="mx-auto h-10 w-10 text-[var(--rose-pink)]" />
                  <p className="mt-3 font-display text-lg text-[var(--maroon)]">
                    Your bag is waiting for a bloom
                  </p>
                  <Link
                    href="/products"
                    onClick={closeDrawer}
                    className="mt-5 inline-block rounded-full bg-[var(--maroon)] px-6 py-2.5 text-xs font-medium text-[var(--cream)]"
                  >
                    Explore Gifts
                  </Link>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={`${item.productId}-${item.variant ?? ""}`}
                    className="flex gap-4 rounded-2xl border border-[var(--gold)]/25 bg-white/70 p-3.5"
                  >
                    <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-[var(--blush-pink)]/30">
                      <SafeImage
                        src={item.image}
                        alt={item.title}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-display text-sm font-medium text-[var(--maroon)]">
                            {item.title}
                          </p>
                          {item.variant && (
                            <p className="text-[11px] text-[var(--dark-brown)]/65">
                              {item.variant}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.productId, item.variant)}
                          aria-label={`Remove ${item.title}`}
                          className="text-[var(--dark-brown)]/50 hover:text-[var(--hot-pink)]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--gold)]/40 px-2 py-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateQty(item.productId, item.variant, item.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="text-xs font-medium">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQty(item.productId, item.variant, item.quantity + 1)
                            }
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="text-xs font-semibold">
                          PKR {(item.price * item.quantity).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}

              {items.length > 0 && (
                <div className="space-y-3 border-t border-[var(--gold)]/25 pt-4">
                  <label className="flex items-center justify-between text-xs font-medium">
                    <span>Complimentary gift wrapping</span>
                    <input
                      type="checkbox"
                      checked={giftWrap}
                      onChange={(e) => setGiftWrap(e.target.checked)}
                      className="h-4 w-4 accent-[var(--maroon)]"
                    />
                  </label>
                  <div>
                    <label className="block text-xs font-medium text-[var(--maroon)]">
                      Add a little note for them
                    </label>
                    <textarea
                      rows={2}
                      value={giftNote}
                      onChange={(e) => setGiftNote(e.target.value)}
                      placeholder="Write a handwritten card message..."
                      className="mt-1.5 w-full rounded-xl border border-[var(--gold)]/40 bg-white/80 px-3 py-2 text-xs outline-none focus:border-[var(--maroon)]"
                    />
                  </div>
                </div>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-[var(--gold)]/30 bg-white/60 p-6">
                <div className="flex items-center justify-between text-sm font-semibold">
                  <span>Subtotal</span>
                  <span>PKR {subtotal.toLocaleString()}</span>
                </div>
                <Link
                  href="/checkout"
                  onClick={closeDrawer}
                  className="mt-4 block w-full rounded-full bg-[var(--maroon)] py-3.5 text-center text-sm font-medium text-[var(--cream)] hover:bg-[var(--burgundy)]"
                >
                  Proceed to Checkout
                </Link>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  );
}
