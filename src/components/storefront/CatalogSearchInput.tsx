"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export function CatalogSearchInput({ initialValue, filters }: {
  initialValue: string;
  filters: { category?: string; collection?: string; sort?: string };
}) {
  const router = useRouter();
  const [value, setValue] = useState(initialValue);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  return <input
    type="search"
    name="q"
    value={value}
    onChange={(event) => {
      const nextValue = event.target.value;
      setValue(nextValue);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        const params = new URLSearchParams();
        const query = nextValue.trim().slice(0, 120);
        if (query) params.set("q", query);
        if (filters.category) params.set("category", filters.category);
        if (filters.collection) params.set("collection", filters.collection);
        if (filters.sort && filters.sort !== "newest") params.set("sort", filters.sort);
        router.replace(`/products${params.size ? `?${params.toString()}` : ""}`, { scroll: false });
      }, 280);
    }}
    placeholder="Search flowers, crochet, gifts…"
    maxLength={120}
    className="min-w-0 flex-1 bg-transparent outline-none"
  />;
}
