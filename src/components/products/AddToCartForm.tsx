"use client";

import { useState } from "react";
import { useCartStore } from "@/store/cartStore";
import { ShoppingBag, Check } from "lucide-react";

interface VariantOption {
  id: string;
  name: string;
  priceDelta: number;
}

interface AddToCartProps {
  productId: string;
  slug: string;
  title: string;
  basePrice: number | null;
  imageUrl?: string | null;
  purchasable: boolean;
  variants: VariantOption[];
}

export function AddToCartForm({
  productId,
  slug,
  title,
  basePrice,
  imageUrl,
  purchasable,
  variants,
}: AddToCartProps) {
  const addItem = useCartStore((state) => state.addItem);
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    variants[0]?.id ?? ""
  );
  const [customization, setCustomization] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const activeVariant = variants.find((v) => v.id === selectedVariantId);
  const unitPrice = (basePrice ?? 0) + (activeVariant?.priceDelta ?? 0);

  function handleAdd() {
    if (!purchasable) return;
    addItem({
      productId,
      slug,
      title,
      price: unitPrice,
      image: imageUrl ?? "",
      variantId: activeVariant?.id,
      variant: activeVariant?.name,
      personalization: customization.trim() || undefined,
    }, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <div className="mt-6 space-y-4">
      {variants.length > 0 && (
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--kp-text)]/70">
            Select Variant
          </label>
          <div className="mt-2 flex flex-wrap gap-2">
            {variants.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setSelectedVariantId(v.id)}
                className={`rounded-full border px-4 py-1.5 text-xs font-medium transition-colors ${
                  selectedVariantId === v.id
                    ? "border-[var(--kp-accent)] bg-[var(--kp-accent)] text-white"
                    : "border-[var(--kp-soft-pink)] bg-white text-[var(--kp-text)]"
                }`}
              >
                {v.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--kp-text)]/70">
          Personalization / Note (Optional)
        </label>
        <input
          type="text"
          value={customization}
          onChange={(e) => setCustomization(e.target.value)}
          placeholder="e.g. Custom colour, name tag, or gift message"
          className="mt-1.5 w-full rounded-2xl border border-[var(--kp-soft-pink)] bg-white px-4 py-2.5 text-sm outline-none focus:border-[var(--kp-accent)]"
        />
      </div>

      <div className="flex items-center gap-3 pt-2">
        <input
          type="number"
          min={1}
          max={20}
          value={quantity}
          onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
          className="w-20 rounded-full border border-[var(--kp-soft-pink)] bg-white px-3 py-2.5 text-center text-sm"
        />
        <button
          type="button"
          disabled={!purchasable}
          onClick={handleAdd}
          className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[var(--kp-accent)] px-6 py-3 text-sm font-semibold text-white transition-transform hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {added ? (
            <>
              <Check className="h-4 w-4" /> Added to Cart
            </>
          ) : purchasable ? (
            <>
              <ShoppingBag className="h-4 w-4" /> Add to Cart · PKR{" "}
              {(unitPrice * quantity).toLocaleString()}
            </>
          ) : (
            "Currently Unavailable / Concept Only"
          )}
        </button>
      </div>
    </div>
  );
}
