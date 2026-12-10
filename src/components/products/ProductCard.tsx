import Link from "next/link";
import Image from "next/image";

interface ProductCardProps {
  slug: string;
  title: string;
  shortDescription?: string | null;
  basePrice: number;
  salePrice?: number | null;
  status: string;
  categoryName?: string | null;
  brandName?: string | null;
  imageUrl?: string | null;
  imageFilters?: { brightness?: number; contrast?: number; saturation?: number };
}

const STATUS_BADGES: Record<string, string> = {
  MADE_TO_ORDER: "MADE TO ORDER",
  CONCEPT: "DESIGN CONCEPT",
  COMING_SOON: "COMING SOON",
  OUT_OF_STOCK: "OUT OF STOCK",
};

export function ProductCard({
  slug,
  title,
  shortDescription,
  basePrice,
  salePrice,
  status,
  categoryName,
  brandName,
  imageUrl,
  imageFilters,
}: ProductCardProps) {
  const badge = STATUS_BADGES[status];
  const displayPrice = salePrice ?? basePrice;

  return (
    <Link
      href={`/products/${slug}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-[var(--gold)]/30 bg-white/90 p-3 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden arch-mask bg-[var(--blush-pink)]/20">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={title}
            fill
            sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 25vw"
            unoptimized={imageUrl.startsWith("http://") || imageUrl.startsWith("https://")}
            style={{ filter: `brightness(${Math.min(200, Math.max(0, imageFilters?.brightness ?? 100))}%) contrast(${Math.min(200, Math.max(0, imageFilters?.contrast ?? 100))}%) saturate(${Math.min(200, Math.max(0, imageFilters?.saturation ?? 100))}%)` }}
            className="object-contain p-3 transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs uppercase tracking-widest text-[var(--maroon)]/70">
            KPink Studio
          </div>
        )}
        {badge && (
          <span className="absolute left-3 top-3 rounded-full border border-[var(--gold)]/40 bg-[var(--cream)]/95 px-3 py-1 text-[10px] font-semibold tracking-wider text-[var(--maroon)]">
            {badge}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-2 pt-4 pb-2">
        {(brandName || categoryName) && (
          <span className="text-[11px] font-semibold uppercase tracking-widest text-[var(--gold)]">
            {brandName || categoryName}
          </span>
        )}
        <h3 className="mt-1 font-display text-lg font-medium text-[var(--maroon)]">
          {title}
        </h3>
        {shortDescription && (
          <p className="mt-1 line-clamp-2 text-xs text-[var(--dark-brown)]/70">
            {shortDescription}
          </p>
        )}
        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="flex flex-wrap items-baseline gap-2 text-sm font-semibold text-[var(--dark-brown)]">
            PKR {displayPrice.toLocaleString("en-PK")}
            {salePrice != null && salePrice < basePrice && (
              <span className="text-xs font-normal text-[var(--dark-brown)]/50 line-through">
                PKR {basePrice.toLocaleString("en-PK")}
              </span>
            )}
          </span>
          <span className="rounded-full bg-[var(--maroon)] px-4 py-1.5 text-xs font-medium text-[var(--cream)] transition-colors group-hover:bg-[var(--burgundy)]">
            View Details
          </span>
        </div>
      </div>
    </Link>
  );
}
