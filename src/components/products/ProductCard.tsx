import Link from "next/link";
import Image from "next/image";

interface ProductCardProps {
  slug: string;
  title: string;
  shortDescription?: string | null;
  basePrice: number | null;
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
  imageUrl,
  imageFilters,
}: ProductCardProps) {
  const badge = STATUS_BADGES[status];
  const displayPrice = salePrice ?? basePrice;
  const hasComparePrice = salePrice != null && basePrice != null && salePrice < basePrice;

  return (
    <Link
      href={`/products/${slug}`}
      className="group flex h-full min-w-0 flex-col overflow-hidden rounded-[1.5rem] border border-[var(--gold)]/35 bg-[var(--kp-card)] p-3 text-[var(--kp-text)] shadow-[0_8px_30px_rgba(46,16,29,.06)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--gold)]/70 hover:shadow-[0_18px_40px_rgba(46,16,29,.12)]"
    >
      <div className="relative aspect-[4/5] w-full shrink-0 overflow-hidden rounded-[1.15rem] border border-[var(--gold)]/15 bg-[var(--kp-soft-pink)]">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={title}
            fill
            sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 25vw"
            unoptimized={imageUrl.startsWith("http://") || imageUrl.startsWith("https://")}
            style={{ filter: `brightness(${Math.min(200, Math.max(0, imageFilters?.brightness ?? 100))}%) contrast(${Math.min(200, Math.max(0, imageFilters?.contrast ?? 100))}%) saturate(${Math.min(200, Math.max(0, imageFilters?.saturation ?? 100))}%)` }}
            className="object-contain p-4 transition-transform duration-500 group-hover:scale-[1.045] sm:p-5"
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

      <div className="flex flex-1 flex-col px-2 pb-2 pt-4">
        {categoryName && (
          <span className="min-h-4 text-[10px] font-semibold uppercase tracking-[.18em] text-[#9a783c]">
            {categoryName}
          </span>
        )}
        {!categoryName && <span className="min-h-4" aria-hidden="true" />}
        <h3 className="mt-1 line-clamp-2 min-h-[3.3rem] font-display text-[1.08rem] font-medium leading-[1.5rem] text-[var(--maroon)]">
          {title}
        </h3>
        {shortDescription ? (
          <p className="mt-1 line-clamp-2 min-h-9 text-[11px] leading-[1.15rem] text-[var(--dark-brown)]/70">
            {shortDescription}
          </p>
        ) : (
          <p className="mt-1 min-h-9" aria-hidden="true" />
        )}
        <div className="mt-auto flex min-h-12 items-center justify-between gap-2 border-t border-[var(--gold)]/20 pt-3">
          <span className="min-w-0 text-[13px] font-semibold leading-5 text-[var(--dark-brown)]">
            {displayPrice == null ? (
              <span className="text-[10px] font-semibold text-[var(--kp-accent)]">Request price on WhatsApp</span>
            ) : (
              <>
                PKR {displayPrice.toLocaleString("en-PK")}
                {hasComparePrice && (
                  <span className="ml-1 block text-[10px] font-normal text-[var(--dark-brown)]/50 line-through sm:inline">
                    PKR {basePrice!.toLocaleString("en-PK")}
                  </span>
                )}
              </>
            )}
          </span>
          <span className="shrink-0 rounded-full bg-[var(--maroon)] px-3 py-2 text-[10px] font-semibold text-[var(--cream)] transition-colors group-hover:bg-[var(--burgundy)] sm:px-3.5 sm:text-[11px]">
            View Details
          </span>
        </div>
      </div>
    </Link>
  );
}
