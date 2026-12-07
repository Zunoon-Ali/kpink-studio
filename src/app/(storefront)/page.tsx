import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { ArrowRight, Flower2, Gift, Heart, Sparkles } from "lucide-react";
import { brandingService } from "@/services/branding.service";
import { productService } from "@/services/product.service";
import { prisma } from "@/lib/db/prisma";
import { ProductCard } from "@/components/products/ProductCard";
import { RouteFallback } from "@/components/RouteFallback";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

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
  const brandStory = settings.brandStory || "Little things, made slowly and thoughtfully, can make an ordinary day feel unforgettable.";
  const heroProduct = featuredProducts.find((product) => product.images?.[0]?.url);

  return (
    <div className="home-page">
      <section className="home-hero" aria-labelledby="home-title">
        <div className="home-hero-copy">
          <div>
            <span className="hero-kicker"><Sparkles size={14} /> Made slowly in Karachi</span>
            <h1 id="home-title">Small creations,<br /><em>big happiness.</em></h1>
            <p>Handmade flowers, keepsakes and thoughtful gifts for the people who make your world softer.</p>
          </div>
          <div className="hero-actions">
            <Link href="/products" className="button button-dark">Find their something <ArrowRight size={16} /></Link>
            <a href="#find-your-feeling" className="hero-scroll-link"><span>Scroll to find a gift</span><span className="scroll-line" /></a>
          </div>
        </div>
        <div className="home-hero-art">
          <Image
            src={heroProduct?.images[0]?.url || "/icon.svg"}
            alt={heroProduct ? heroProduct.images[0]?.altText || heroProduct.title : `${settings.brandName} floral emblem`}
            fill
            priority
            unoptimized={Boolean(heroProduct?.images[0]?.url)}
            sizes="(max-width: 760px) 100vw, 48vw"
            className={heroProduct ? "home-hero-product-image" : "home-hero-logo-image"}
          />
          <span className="hero-image-label">{heroProduct ? "A little made-by-hand magic" : "Handmade with love · Karachi"}</span>
          {heroProduct && <Link className="hero-product-link" href={`/products/${heroProduct.slug}`}><span>{heroProduct.title}</span><ArrowRight size={16} /></Link>}
          <span className="hero-image-index">01 / made to be kept</span>
        </div>
      </section>

      <div className="promise-strip" aria-label="Our promise">
        <span>Thoughtfully made</span><i /><span>Wrapped with care</span><i /><span>Sent from Karachi</span><i /><span>Made to make you smile</span>
      </div>

      {collections.length > 0 && (
        <section className="home-section collections-section" id="find-your-feeling">
          <ScrollReveal>
            <div className="section-heading">
              <div><p className="eyebrow">A place for every feeling</p><h2>Find your kind of lovely.</h2><p className="section-deck">A little something for the moments you want to remember.</p></div>
              <Link href="/collections" className="text-link">Browse all collections <ArrowRight size={15} /></Link>
            </div>
          </ScrollReveal>
          <div className="collection-grid">
            {collections.map((collection, index) => (
              <ScrollReveal key={collection.id} delay={index * 90}>
                <Link href={`/collections/${collection.slug}`} className={`collection-tile collection-tile-${index + 1}`}>
                  {collection.bannerUrl && <Image src={collection.bannerUrl} alt="" fill sizes="(max-width: 768px) 100vw, 33vw" unoptimized className="collection-image" />}
                  <span className="collection-count">{collection._count.products} {collection._count.products === 1 ? "piece" : "pieces"}</span>
                  <span className="collection-copy"><strong>{collection.name}</strong>{collection.description && <small>{collection.description}</small>}<span className="collection-cta">Explore the collection <ArrowRight size={15} /></span></span>
                </Link>
              </ScrollReveal>
            ))}
          </div>
        </section>
      )}

      <section className="home-section picks-section" id={collections.length === 0 ? "find-your-feeling" : undefined} aria-labelledby="picks-title">
        <ScrollReveal>
          <div className="section-heading">
            <div><p className="eyebrow">Made for the little moments</p><h2 id="picks-title">Pieces to keep close.</h2><p className="section-deck">Hand-finished favourites, ready to make somebody&rsquo;s day.</p></div>
            <Link href="/products" className="text-link">Shop every piece <ArrowRight size={15} /></Link>
          </div>
        </ScrollReveal>
        {featuredProducts.length > 0 ? (
          <div className="product-grid">
            {featuredProducts.slice(0, 4).map((product, index) => (
              <ScrollReveal key={product.id} delay={index * 70}>
                <ProductCard slug={product.slug} title={product.title} shortDescription={product.shortDescription} basePrice={Number(product.basePrice)} salePrice={product.salePrice ? Number(product.salePrice) : null} status={product.status} categoryName={product.category?.name} imageUrl={product.images?.[0]?.url} />
              </ScrollReveal>
            ))}
          </div>
        ) : (
          <div className="home-empty"><Flower2 size={24} /><p>Our next little creation is on its way.</p></div>
        )}
      </section>

      <ScrollReveal>
        <section className="story-section">
          <div className="story-mark"><Image src="/logo.png" alt={`${settings.brandName} emblem`} width={156} height={156} /></div>
          <div className="story-copy"><p className="eyebrow">A little note from our studio</p><h2>Made with love.<br /><em>Kept close, always.</em></h2><p>{brandStory}</p><Link href="/about" className="text-link">Get to know our story <ArrowRight size={15} /></Link></div>
          <div className="story-aside"><span>Made by hand</span><p>Each petal placed.<br />Each ribbon tied.<br />Each parcel packed<br />just for you.</p><Heart size={20} /></div>
        </section>
      </ScrollReveal>

      <section className="home-section ritual-section" aria-labelledby="ritual-title">
        <ScrollReveal>
          <div className="ritual-intro"><p className="eyebrow">From our hands to theirs</p><h2 id="ritual-title">A little care in<br /><em>every part.</em></h2><p>Because the feeling starts before the gift is even opened.</p></div>
        </ScrollReveal>
        <div className="ritual-grid">
          <ScrollReveal><article className="ritual-card"><span className="ritual-number">01</span><div className="ritual-icon"><Flower2 size={23} /></div><h3>Made by hand</h3><p>Every bloom and keepsake is shaped slowly, one thoughtful detail at a time.</p></article></ScrollReveal>
          <ScrollReveal delay={100}><article className="ritual-card"><span className="ritual-number">02</span><div className="ritual-icon"><Heart size={23} /></div><h3>Wrapped with care</h3><p>We prepare each order like we are sending it to someone we love.</p></article></ScrollReveal>
          <ScrollReveal delay={200}><article className="ritual-card"><span className="ritual-number">03</span><div className="ritual-icon"><Gift size={23} /></div><h3>Ready to delight</h3><p>A keepsake made to bring a little joy today and stay lovely for years.</p></article></ScrollReveal>
        </div>
      </section>

      <ScrollReveal>
        <section className="home-cta"><div><p className="eyebrow">Have someone in mind?</p><h2>Let&rsquo;s find their<br /><em>something special.</em></h2></div><Link href="/contact" className="button button-light">Tell us what they love <ArrowRight size={16} /></Link><span className="cta-flower" aria-hidden="true">✳</span></section>
      </ScrollReveal>
    </div>
  );
}
