"use client";

import Image from "next/image";
import Link from "next/link";
import { Search, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";

type SearchResult = {
  products: Array<{ id: string; title: string; slug: string; price: number; image: string | null }>;
  collections: Array<{ name: string; slug: string; bannerUrl: string | null }>;
};

export function GlobalSearchPanel({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult>({ products: [], collections: [] });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const value = query.trim();
    if (value.length < 2) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(value)}`, { signal: controller.signal });
        if (!response.ok) throw new Error("Search is unavailable");
        setResults(await response.json() as SearchResult);
      } catch {
        if (!controller.signal.aborted) setResults({ products: [], collections: [] });
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 220);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [query]);

  return <div className="fixed inset-x-0 top-[4.5rem] z-50 px-3 sm:px-6" role="dialog" aria-label="Search products and collections">
    <div className="mx-auto max-w-3xl overflow-hidden rounded-2xl border border-[var(--gold)]/40 bg-[#fffdf9] shadow-2xl">
      <form action="/products" className="flex items-center gap-3 border-b border-[var(--gold)]/20 px-4 py-3 sm:px-5">
        <Search size={19} className="shrink-0 text-[var(--maroon)]" aria-hidden="true" />
        <label className="sr-only" htmlFor="global-store-search">Search products and collections</label>
        <input id="global-store-search" name="q" autoFocus value={query} onChange={(event) => { const next = event.target.value; setQuery(next); setResults({ products: [], collections: [] }); setLoading(next.trim().length >= 2); }} placeholder="Type a product or collection name…" maxLength={120} className="min-w-0 flex-1 bg-transparent py-2 text-sm text-[var(--dark-brown)] outline-none placeholder:text-[var(--dark-brown)]/45" />
        <button type="button" onClick={onClose} className="rounded-full px-3 py-2 text-xs text-[var(--dark-brown)]/65 hover:bg-black/5">Close</button>
        <button type="submit" className="hidden rounded-full bg-[var(--maroon)] px-4 py-2 text-xs font-semibold text-white sm:inline-flex">All results</button>
      </form>
      {query.trim().length >= 2 && <div className="max-h-[65vh] overflow-y-auto p-3 sm:p-4" aria-live="polite">
        {loading ? <p className="px-3 py-5 text-sm text-[var(--dark-brown)]/65">Searching the catalog…</p> : results.products.length === 0 && results.collections.length === 0 ? <p className="px-3 py-5 text-sm text-[var(--dark-brown)]/65">No matching products or collections yet.</p> : <>
          {results.products.length > 0 && <><p className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-[.18em] text-[var(--maroon)]/60">Products</p><div className="grid gap-1">{results.products.map((product) => <Link key={product.id} href={`/products/${product.slug}`} onClick={onClose} className="flex min-w-0 items-center gap-3 rounded-xl p-2 transition-colors hover:bg-[var(--cream)]"><span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[var(--cream)]">{product.image && <Image src={product.image} alt="" fill sizes="48px" unoptimized className="object-contain p-1"/>}</span><span className="min-w-0 flex-1 truncate text-sm font-medium text-[var(--dark-brown)]">{product.title}</span><span className="shrink-0 text-xs text-[var(--maroon)]">PKR {product.price.toLocaleString("en-PK")}</span></Link>)}</div></>}
          {results.collections.length > 0 && <><p className="px-2 pb-2 pt-4 text-[10px] font-semibold uppercase tracking-[.18em] text-[var(--maroon)]/60">Collections</p><div className="grid gap-1">{results.collections.map((collection) => <Link key={collection.slug} href={`/collections/${collection.slug}`} onClick={onClose} className="flex items-center justify-between rounded-xl px-3 py-3 text-sm font-medium text-[var(--dark-brown)] hover:bg-[var(--cream)]"><span>{collection.name}</span><ArrowRight size={15}/></Link>)}</div></>}
          <Link href={`/products?q=${encodeURIComponent(query.trim())}`} onClick={onClose} className="mt-3 flex items-center justify-center gap-2 rounded-xl border border-[var(--gold)]/30 px-4 py-3 text-xs font-semibold text-[var(--maroon)] hover:bg-[var(--cream)]">View all matches <ArrowRight size={14}/></Link>
        </>}
      </div>}
    </div>
  </div>;
}
