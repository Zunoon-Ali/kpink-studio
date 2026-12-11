"use client";

import { useMemo, useState } from "react";
import { Search, ChevronDown } from "lucide-react";

export interface FaqEntry { id: string; question: string; answer: string; category: string }

export function FaqExplorer({ items }: { items: FaqEntry[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All questions");
  const categories = useMemo(() => ["All questions", ...new Set(items.map((item) => item.category).filter(Boolean))], [items]);
  const visible = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    return items.filter((item) => (category === "All questions" || item.category === category) && (!term || `${item.question} ${item.answer} ${item.category}`.toLocaleLowerCase().includes(term)));
  }, [items, category, query]);

  return <>
    <div className="kp-faq-controls"><label className="kp-faq-search"><Search size={17}/><span className="sr-only">Search frequently asked questions</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search a question…" maxLength={100}/></label><div className="kp-faq-categories" aria-label="Filter questions by topic">{categories.map((item) => <button key={item} type="button" onClick={() => setCategory(item)} aria-pressed={category === item} className={category === item ? "is-active" : ""}>{item}</button>)}</div></div>
    <div className="kp-faq-list" aria-live="polite">{visible.map((item, index) => <details key={item.id} className="kp-faq-item" open={index === 0 && Boolean(query || category !== "All questions")}><summary><span><small>{item.category}</small>{item.question}</span><ChevronDown size={18} aria-hidden="true"/></summary><div className="kp-faq-answer">{item.answer}</div></details>)}{visible.length === 0 && <p className="kp-faq-empty">No matching questions. Try another phrase or browse all topics.</p>}</div>
  </>;
}
