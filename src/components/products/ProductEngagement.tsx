"use client";

import { useEffect, useState } from "react";
import { Heart, Share2, Sparkles, Star, ThumbsUp } from "lucide-react";

type Review = { id: string; customerName: string; rating: number; comment: string; createdAt: Date | string };

export function ProductEngagement({ productId, slug, reviews }: { productId: string; slug: string; reviews: Review[] }) {
  const [liked, setLiked] = useState(false);
  const [counts, setCounts] = useState({ likeCount: 0, loveCount: 0, wowCount: 0 });
  const [busy, setBusy] = useState(false);
  const [reacting, setReacting] = useState(false);
  const [reactionNotice, setReactionNotice] = useState("");
  const [selectedReaction, setSelectedReaction] = useState<string | null>(null);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [reviewFeedback, setReviewFeedback] = useState("");
  useEffect(() => { let active = true; fetch(`/api/products/${productId}/reactions`, { cache: "no-store" }).then((response) => response.ok ? response.json() : null).then((data) => { if (active && data) { setCounts(data); setSelectedReaction(data.selectedReaction ?? null); } }).catch(() => {}); return () => { active = false; }; }, [productId]);

  async function react(reaction: "like" | "love" | "wow") {
    if (reacting || selectedReaction === reaction) return;
    setReacting(true); setReactionNotice("");
    try {
      const response = await fetch(`/api/products/${productId}/reactions`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reaction }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Couldn't save that reaction.");
      setCounts(data); setSelectedReaction(data.selectedReaction); setReactionNotice("Reaction saved.");
    } catch (error) { setReactionNotice(error instanceof Error ? error.message : "Couldn't save that reaction."); }
    finally { setReacting(false); }
  }

  return <section className="mt-8 border-t border-[var(--kp-soft-pink)] pt-6">
    <div className="flex gap-3">
      <button type="button" onClick={() => setLiked((current) => !current)} className="inline-flex items-center gap-2 rounded-full border border-[var(--kp-soft-pink)] px-4 py-2 text-sm" aria-pressed={liked}><Heart size={16} fill={liked ? "currentColor" : "none"}/> {liked ? "Saved" : "Save"}</button>
      <button type="button" onClick={async () => { const url = `${window.location.origin}/products/${slug}`; try { if (navigator.share) await navigator.share({ title: document.title, url }); else await navigator.clipboard.writeText(url); } catch { /* sharing was dismissed */ } }} className="inline-flex items-center gap-2 rounded-full border border-[var(--kp-soft-pink)] px-4 py-2 text-sm"><Share2 size={16}/> Share</button>
    </div>
    <div className="mt-5 flex flex-wrap gap-2" aria-label="Anonymous product reactions">
      <button type="button" onClick={() => void react("like")} aria-pressed={selectedReaction === "like"} aria-label={`Like, ${counts.likeCount}`} className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm transition-colors ${selectedReaction === "like" ? "border-[var(--kp-accent)] bg-[var(--kp-soft-pink)]" : "border-[var(--kp-soft-pink)] bg-white hover:border-[var(--kp-accent)] hover:bg-[var(--kp-cream)]"}`}><ThumbsUp size={16}/> Like <span className="font-semibold tabular-nums">{counts.likeCount}</span></button>
      <button type="button" onClick={() => void react("love")} aria-pressed={selectedReaction === "love"} aria-label={`Love, ${counts.loveCount}`} className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm transition-colors ${selectedReaction === "love" ? "border-[var(--kp-accent)] bg-[var(--kp-soft-pink)]" : "border-[var(--kp-soft-pink)] bg-white hover:border-[var(--kp-accent)] hover:bg-[var(--kp-cream)]"}`}><Heart size={16}/> Love <span className="font-semibold tabular-nums">{counts.loveCount}</span></button>
      <button type="button" onClick={() => void react("wow")} aria-pressed={selectedReaction === "wow"} aria-label={`Beautiful, ${counts.wowCount}`} className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm transition-colors ${selectedReaction === "wow" ? "border-[var(--kp-accent)] bg-[var(--kp-soft-pink)]" : "border-[var(--kp-soft-pink)] bg-white hover:border-[var(--kp-accent)] hover:bg-[var(--kp-cream)]"}`}><Sparkles size={16}/> Beautiful <span className="font-semibold tabular-nums">{counts.wowCount}</span></button>
    </div>
    {reactionNotice && <p role="status" className="mt-2 text-xs text-[var(--kp-accent)]">{reactionNotice}</p>}
    <h2 className="mt-7 font-serif-display text-2xl">Customer reviews ({reviews.length})</h2>
    {reviews.slice(0, showAllReviews ? reviews.length : 3).map((review) => <article key={review.id} className="mt-4 rounded-2xl bg-[var(--kp-cream)] p-4"><p className="flex items-center gap-1 text-amber-600" aria-label={`${review.rating} out of 5 stars`}>{Array.from({ length: 5 }, (_, i) => <Star key={i} size={14} fill={i < review.rating ? "currentColor" : "none"}/>)}</p><p className="mt-2 text-sm leading-relaxed">{review.comment}</p><p className="mt-2 text-xs text-[var(--kp-text)]/60">{review.customerName} · {new Date(review.createdAt).toLocaleDateString("en-PK")}</p></article>)}
    {reviews.length > 3 && <button type="button" onClick={() => setShowAllReviews((value) => !value)} className="mt-4 rounded-full border border-[var(--kp-soft-pink)] px-4 py-2 text-xs font-semibold text-[var(--kp-accent)]">{showAllReviews ? "Show fewer reviews" : `Show more reviews (${reviews.length - 3} more)`}</button>}
    {!reviews.length && <p className="mt-2 text-sm text-[var(--kp-text)]/60">No approved reviews yet. Be the first to share your experience.</p>}
    <form className="mt-6 grid max-w-xl gap-3" onSubmit={async (event) => { event.preventDefault(); setBusy(true); setReviewFeedback(""); const form = event.currentTarget; const data = new FormData(form); try { const response = await fetch("/api/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId, customerName: data.get("name"), rating: Number(data.get("rating")), comment: data.get("comment") }) }); const result = await response.json(); if (!response.ok) throw new Error(result.error); setReviewFeedback(result.message); form.reset(); } catch (error) { setReviewFeedback(error instanceof Error ? error.message : "Review submission failed."); } finally { setBusy(false); } }}>
      <h3 className="font-semibold">Write a review</h3><input required minLength={2} maxLength={80} name="name" placeholder="Your name" className="rounded-xl border border-[var(--kp-soft-pink)] bg-white px-4 py-3 text-sm"/><select name="rating" defaultValue="5" className="rounded-xl border border-[var(--kp-soft-pink)] bg-white px-4 py-3 text-sm"><option value="5">5 stars</option><option value="4">4 stars</option><option value="3">3 stars</option><option value="2">2 stars</option><option value="1">1 star</option></select><textarea required minLength={8} maxLength={1500} name="comment" placeholder="How was your handmade piece?" rows={4} className="rounded-xl border border-[var(--kp-soft-pink)] bg-white px-4 py-3 text-sm"/><button disabled={busy} className="w-fit rounded-full bg-[var(--kp-accent)] px-5 py-2.5 text-sm text-white disabled:opacity-60">{busy ? "Submitting…" : "Submit review"}</button>
    </form>
    {reviewFeedback && <p role="status" className="mt-2 text-xs text-[var(--kp-accent)]">{reviewFeedback}</p>}
  </section>;
}
