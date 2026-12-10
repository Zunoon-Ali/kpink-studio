"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartLineItem {
  productId: string;
  slug: string;
  title: string;
  price: number;
  image: string;
  variantId?: string;
  variant?: string;
  personalization?: string;
  quantity: number;
}

interface CartStore {
  items: CartLineItem[];
  isOpen: boolean;
  giftWrap: boolean;
  giftNote: string;
  toastMessage: string | null;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: Omit<CartLineItem, "quantity">, qty?: number) => void;
  updateQty: (productId: string, variant: string | undefined, qty: number) => void;
  removeItem: (productId: string, variant?: string) => void;
  setGiftWrap: (val: boolean) => void;
  setGiftNote: (note: string) => void;
  clearCart: () => void;
  clearToast: () => void;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      giftWrap: true,
      giftNote: "",
      toastMessage: null,

      openDrawer: () => set({ isOpen: true }),
      closeDrawer: () => set({ isOpen: false }),

      addItem: (incoming, qty = 1) => {
        const items = get().items;
        const idx = items.findIndex(
          (i) =>
            i.productId === incoming.productId &&
            (i.variantId ?? i.variant ?? "") === (incoming.variantId ?? incoming.variant ?? "")
        );
        if (idx >= 0) {
          const next = [...items];
          next[idx] = { ...next[idx], quantity: next[idx].quantity + qty };
          set({ items: next, toastMessage: `${incoming.title} added to bag` });
        } else {
          set({
            items: [...items, { ...incoming, quantity: qty }],
            toastMessage: `${incoming.title} added to bag`,
          });
        }
        setTimeout(() => {
          set({ toastMessage: null });
        }, 2600);
      },

      updateQty: (productId, variant, qty) => {
        if (qty <= 0) {
          get().removeItem(productId, variant);
          return;
        }
        set({
          items: get().items.map((i) =>
            i.productId === productId && (i.variant ?? "") === (variant ?? "")
              ? { ...i, quantity: qty }
              : i
          ),
        });
      },

      removeItem: (productId, variant) => {
        set({
          items: get().items.filter(
            (i) =>
              !(
                i.productId === productId &&
                (i.variant ?? "") === (variant ?? "")
              )
          ),
        });
      },

      setGiftWrap: (giftWrap) => set({ giftWrap }),
      setGiftNote: (giftNote) => set({ giftNote }),
      clearCart: () => set({ items: [], giftNote: "" }),
      clearToast: () => set({ toastMessage: null }),
    }),
    {
      name: "kpink-bag-storage",
      partialize: (state) => ({
        items: state.items,
        giftWrap: state.giftWrap,
        giftNote: state.giftNote,
      }),
    }
  )
);
