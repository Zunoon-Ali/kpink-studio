import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { absoluteSiteUrl, metaDescription } from "@/lib/seo/site";
import { ArrowLeft } from "lucide-react";
import { RouteFallback } from "@/components/RouteFallback";

type BlogArticleProps = { params: Promise<{ slug: string }> };

async function getPublishedPost(slug: string) {
  return prisma.blogPost.findFirst({ where: { slug, isPublished: true } });
}

export async function generateMetadata({ params }: BlogArticleProps): Promise<Metadata> {
  await io();
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) return { title: "Story not found", robots: { index: false, follow: false } };

  const description = metaDescription(post.seoDescription || post.excerpt);
  const image = post.coverImageUrl || "/opengraph-image";
  return {
    title: post.seoTitle || post.title,
    description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.seoTitle || post.title,
      description,
      url: absoluteSiteUrl(`/blog/${post.slug}`),
      publishedTime: post.publishedAt?.toISOString(),
      images: [{ url: image, alt: post.title }],
    },
    twitter: { card: "summary_large_image", title: post.seoTitle || post.title, description, images: [image] },
  };
}

export default function BlogArticlePage(props: BlogArticleProps) {
  return <Suspense fallback={<RouteFallback />}><BlogArticleContent {...props} /></Suspense>;
}

async function BlogArticleContent({ params }: BlogArticleProps) {
  await io();
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) notFound();

  const articleData = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.seoDescription || post.excerpt,
    datePublished: post.publishedAt?.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    image: post.coverImageUrl || absoluteSiteUrl("/opengraph-image"),
    mainEntityOfPage: absoluteSiteUrl(`/blog/${post.slug}`),
    author: { "@type": "Organization", name: "K Pink Studio" },
    publisher: { "@type": "Organization", name: "K Pink Studio", logo: absoluteSiteUrl("/logo.png") },
  };

  return (
    <article className="journal-article">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleData).replace(/</g, "\\u003c") }} />
      <Link href="/blog" className="text-link"><ArrowLeft size={15} /> Back to the journal</Link>
      <header className="journal-article-heading">
        <p className="eyebrow">{post.category}</p>
        <h1>{post.title}</h1>
        <p className="journal-article-excerpt">{post.excerpt}</p>
        {post.publishedAt && <time dateTime={post.publishedAt.toISOString()}>{post.publishedAt.toLocaleDateString("en-PK", { year: "numeric", month: "long", day: "numeric" })}</time>}
      </header>
      {post.coverImageUrl && <div className="journal-article-cover"><Image src={post.coverImageUrl} alt={post.title} fill sizes="(max-width: 800px) 100vw, 1100px" unoptimized={post.coverImageUrl.startsWith("http://") || post.coverImageUrl.startsWith("https://")} priority className="journal-article-cover-image" /></div>}
      <div className="journal-article-content">{post.content}</div>
    </article>
  );
}
