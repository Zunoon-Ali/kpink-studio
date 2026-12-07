import { Suspense } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";

export default function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  return <Suspense fallback={<main className="mx-auto min-h-[50vh] max-w-3xl px-6 py-24" aria-busy="true" />}><SearchRedirect searchParams={searchParams} /></Suspense>;
}

async function SearchRedirect({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await io();
  const { q } = await searchParams;
  return redirect(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
}
