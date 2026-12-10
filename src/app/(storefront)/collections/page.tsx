import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { RouteFallback } from "@/components/RouteFallback";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { SafeImage } from "@/components/ui/SafeImage";

const COLLECTION_IMAGES: Record<string, string> = {
  "flower-gifts": "/Gemini_Generated_Image_8o94es8o94es8o94.jpeg",
  "floral-keepsakes": "/945399989_17897640810684316_3492362515782300320_n.webp",
  "handmade-accessories": "/Gemini_Generated_Image_5sghr55sghr55sgh.jpeg",
};

export const instant = false;
export const metadata: Metadata = {
  title: "Gift Collections",
  description: "Browse thoughtful handmade gift collections, floral keepsakes and little creations made in Karachi.",
  alternates: { canonical: "/collections" },
};

export default function CollectionsPage() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <CollectionsContent />
    </Suspense>
  );
}

async function CollectionsContent() {
  await io();
  const collections = await prisma.collection
    .findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { products: true } } },
    });

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--kp-accent)]">
          Curated
        </span>
        <h1 className="mt-2 font-serif-display text-4xl font-semibold">
          Our Collections
        </h1>
      </div>

      {collections.length === 0 ? (
        <p className="mt-10 text-center text-sm text-[var(--kp-text)]/70">
          Collections will appear here once added from the Admin Dashboard.
        </p>
      ) : (
        <div className="collection-index-grid mt-10">
          {collections.map((collection, index) => (
            <ScrollReveal key={collection.id} delay={(index % 3) * 70}>
              <Link
                href={`/collections/${collection.slug}`}
                className="collection-index-card group overflow-hidden rounded-3xl border border-[var(--kp-soft-pink)] bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[var(--kp-cream)]"><SafeImage src={collection.bannerUrl || COLLECTION_IMAGES[collection.slug] || "/Gemini_Generated_Image_8o94es8o94es8o94.jpeg"} alt={collection.name} fill className="object-cover transition-transform duration-500 group-hover:scale-105" /></div>
                <div className="p-5"><h2 className="font-serif-display text-2xl font-semibold">{collection.name}</h2>
                  {collection.description && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--kp-text)]/75">{collection.description}</p>}
                  <p className="mt-4 text-xs font-medium text-[var(--kp-accent)]">{collection._count.products > 0 ? `${collection._count.products} pieces` : "Explore this collection"} →</p>
                </div>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      )}
    </div>
  );
}
