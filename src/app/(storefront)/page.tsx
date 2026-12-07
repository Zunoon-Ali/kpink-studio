import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { ArrowRight, Flower2, Heart, Sparkles } from "lucide-react";
import { brandingService } from "@/services/branding.service";
import { productService } from "@/services/product.service";
import { prisma } from "@/lib/db/prisma";
import { ProductCard } from "@/components/products/ProductCard";
import { RouteFallback } from "@/components/RouteFallback";

export const instant = false;

export default function HomePage() {
  return <Suspense fallback={<RouteFallback />}><HomePageContent /></Suspense>;
}

async function HomePageContent() {
  await io();
  const [settings, featuredProducts, collections] = await Promise.all([
    brandingService.getSettings(),
    productService.listPublic({ featured: true }),
    prisma.collection.findMany({
      where: { isActive: true, isFeatured: true },
      orderBy: { sortOrder: "asc" },
      take: 3,
      include: { _count: { select: { products: true } } },
    }).catch(() => []),
  ]);
  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="home-banner">
          <Image src="/banner.png" alt="K Pink Studio handmade gifts, crochet creations and flowers — create, gift, smile" fill priority sizes="100vw" className="home-banner-image" />
        </div>
        <div className="home-hero-copy">
          <div><span className="hero-kicker"><Sparkles size={14} /> Made by hand in Karachi</span><h1>Small creations,<br /><em>big happiness.</em></h1><p>Handmade flowers, keepsakes and thoughtful gifts made with love for your favourite people.</p></div>
          <div className="hero-actions"><Link href="/products" className="button button-dark">Find a lovely gift <ArrowRight size={16} /></Link><Link href="/about" className="text-link">The story behind {settings.brandName}<ArrowRight size={15} /></Link></div>
        </div>
      </section>

      <div className="promise-strip"><span>Thoughtfully made</span><i /> <span>Wrapped with care</span><i /> <span>Sent from Karachi</span><i /> <span>Made to make you smile</span></div>

      {collections.length > 0 && (
        <section className="home-section collections-section">
          <div className="section-heading"><div><p className="eyebrow">A place for every feeling</p><h2>Find your kind of lovely.</h2></div><Link href="/collections" className="text-link">All collections <ArrowRight size={15} /></Link></div>
          <div className="collection-grid">
            {collections.map((collection, index) => (
              <Link key={collection.id} href={`/collections/${collection.slug}`} className={`collection-tile collection-tile-${index + 1}`}>
                {collection.bannerUrl && <Image src={collection.bannerUrl} alt="" fill sizes="(max-width: 768px) 100vw, 33vw" unoptimized className="collection-image" />}
                <span className="collection-count">{collection._count.products} {collection._count.products === 1 ? "piece" : "pieces"}</span>
                <span className="collection-copy"><strong>{collection.name}</strong>{collection.description && <small>{collection.description}</small>}<span className="collection-cta">Explore <ArrowRight size={15} /></span></span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="home-section picks-section">
        <div className="section-heading"><div><p className="eyebrow">A few favourites</p><h2>Little things to love.</h2></div><Link href="/products" className="text-link">Shop all pieces <ArrowRight size={15} /></Link></div>
        {featuredProducts.length > 0 ? (
          <div className="product-grid">
            {featuredProducts.slice(0, 4).map((product) => (
              <ProductCard key={product.id} slug={product.slug} title={product.title} shortDescription={product.shortDescription} basePrice={Number(product.basePrice)} salePrice={product.salePrice ? Number(product.salePrice) : null} status={product.status} categoryName={product.category?.name} imageUrl={product.images?.[0]?.url} />
            ))}
          </div>
        ) : (
          <div className="home-empty"><Flower2 size={24} /><p>Our next little creation is on its way.</p></div>
        )}
      </section>

      <section className="story-section">
        <div className="story-mark"><Image src="/logo.png" alt={`${settings.brandName} emblem`} width={156} height={156} /></div>
        <div className="story-copy"><p className="eyebrow">A little note from our studio</p><h2>Made with love.<br /><em>Kept close, always.</em></h2><p>{settings.brandStory}</p><Link href="/about" className="text-link">Get to know us <ArrowRight size={15} /></Link></div>
        <div className="story-aside"><span>01</span><p>Each petal placed.<br />Each ribbon tied.<br />Each parcel packed<br />just for you.</p><Heart size={20} /></div>
      </section>

      <section className="home-cta"><div><p className="eyebrow">Have someone in mind?</p><h2>Let’s find their<br /><em>something special.</em></h2></div><Link href="/contact" className="button button-light">Tell us what they love <ArrowRight size={16} /></Link><span className="cta-flower">✳</span></section>
    </div>
  );
}
