import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

interface ProductCardProps {
  slug: string;
  title: string;
  shortDescription?: string | null;
  basePrice: number;
  salePrice?: number | null;
  status: string;
  categoryName?: string | null;
  imageUrl?: string | null;
}

const STATUS_BADGES: Record<string, string> = {
  MADE_TO_ORDER: "Made to order",
  CONCEPT: "A little preview",
  COMING_SOON: "Coming soon",
  OUT_OF_STOCK: "Resting for now",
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
}: ProductCardProps) {
  const displayPrice = salePrice ?? basePrice;

  return (
    <Link href={`/products/${slug}`} className="product-card group">
      <div className="product-card-image">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            unoptimized
            className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="product-placeholder" aria-hidden="true"><span>K</span></div>
        )}
        {STATUS_BADGES[status] && <span className="product-badge">{STATUS_BADGES[status]}</span>}
        {salePrice != null && salePrice < basePrice && <span className="sale-badge">A little less</span>}
      </div>
      <div className="product-card-copy">
        <div className="product-card-topline">
          <p className="product-category">{categoryName || "Made by hand"}</p>
          <ArrowUpRight size={17} className="product-arrow" aria-hidden="true" />
        </div>
        <h3>{title}</h3>
        {shortDescription && <p className="product-description">{shortDescription}</p>}
        <div className="product-price">
          <span>PKR {displayPrice.toLocaleString("en-PK")}</span>
          {salePrice != null && salePrice < basePrice && <del>PKR {basePrice.toLocaleString("en-PK")}</del>}
        </div>
      </div>
    </Link>
  );
}
