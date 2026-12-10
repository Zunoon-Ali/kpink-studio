import { ProductCard } from "@/components/products/ProductCard";

type ListingProduct = {
  id: string;
  slug: string;
  title: string;
  shortDescription: string | null;
  basePrice: unknown;
  salePrice: unknown;
  status: string;
  category: { name: string } | null;
  brand: { name: string } | null;
  images: Array<{ url: string; brightness: number; contrast: number; saturation: number }>;
};

export function TaxonomyListing({
  name,
  description,
  products,
}: {
  name: string;
  description: string | null;
  products: ListingProduct[];
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <header className="rounded-3xl bg-[var(--kp-cream)] p-8 text-center">
        <h1 className="font-serif-display text-4xl font-semibold">{name}</h1>
        {description && <p className="mx-auto mt-3 max-w-2xl text-sm text-[var(--kp-text)]/80">{description}</p>}
      </header>
      {products.length === 0 ? (
        <p className="mt-12 text-center text-sm text-[var(--kp-text)]/70">There are no published pieces here yet. Please check back soon.</p>
      ) : (
        <div className="product-grid mt-10">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              slug={product.slug}
              title={product.title}
              shortDescription={product.shortDescription}
              basePrice={Number(product.basePrice)}
              salePrice={product.salePrice == null ? null : Number(product.salePrice)}
              status={product.status}
              categoryName={product.category?.name}
              brandName={product.brand?.name}
              imageUrl={product.images[0]?.url}
              imageFilters={product.images[0]}
            />
          ))}
        </div>
      )}
    </div>
  );
}
