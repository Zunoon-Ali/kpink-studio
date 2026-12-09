"use client";

import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";

interface BlogPostItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  isPublished: boolean;
}

export default function AdminBlogsPage() {
  const [posts, setPosts] = useState<BlogPostItem[]>([]);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("Gifting Guides");
  const [saving, setSaving] = useState(false);

  async function loadPosts() {
    const res = await fetch("/api/admin/blogs");
    if (res.ok) setPosts(await res.json());
  }

  useEffect(() => {
    loadPosts();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/admin/blogs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        slug: slug || title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        excerpt,
        content,
        category,
        isPublished: true,
      }),
    });
    setSaving(false);
    if (res.ok) {
      setTitle("");
      setSlug("");
      setExcerpt("");
      setContent("");
      loadPosts();
    }
  }

  async function handleDelete(id: string) {
    await fetch(`/api/admin/blogs?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    loadPosts();
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--gold)]">
          Studio Journal
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-[var(--maroon)]">
          Blogs &amp; Stories
        </h1>
      </div>

      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-3xl border border-[var(--gold)]/30 bg-white/90 p-6 shadow-sm"
      >
        <h2 className="font-display text-xl font-semibold text-[var(--maroon)]">
          Create New Story
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            required
            placeholder="Story Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded-2xl border border-[var(--gold)]/40 bg-[var(--cream)]/50 px-4 py-2.5 text-sm"
          />
          <input
            placeholder="Slug (auto-generated if empty)"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="rounded-2xl border border-[var(--gold)]/40 bg-[var(--cream)]/50 px-4 py-2.5 text-sm"
          />
        </div>
        <input
          required
          placeholder="Short Excerpt"
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          className="w-full rounded-2xl border border-[var(--gold)]/40 bg-[var(--cream)]/50 px-4 py-2.5 text-sm"
        />
        <textarea
          required
          rows={4}
          placeholder="Full Story Content..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full rounded-2xl border border-[var(--gold)]/40 bg-[var(--cream)]/50 px-4 py-2.5 text-sm"
        />
        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-[var(--maroon)] px-7 py-2.5 text-sm font-semibold text-[var(--cream)] hover:bg-[var(--burgundy)] disabled:opacity-50"
        >
          {saving ? "Publishing..." : "Publish Story"}
        </button>
      </form>

      <div className="rounded-3xl border border-[var(--gold)]/30 bg-white/90 p-6 shadow-sm">
        {posts.length === 0 ? (
          <p className="py-8 text-center text-sm text-[var(--dark-brown)]/65">
            No blog posts yet.
          </p>
        ) : (
          <div className="space-y-3">
            {posts.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-2xl border border-[var(--gold)]/20 p-4"
              >
                <div>
                  <p className="font-display text-lg font-medium text-[var(--maroon)]">
                    {p.title}
                  </p>
                  <p className="text-xs text-[var(--dark-brown)]/65">
                    {p.category} · /{p.slug}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(p.id)}
                  aria-label="Delete post"
                  className="rounded-full p-2 text-[var(--maroon)] hover:bg-[var(--blush-pink)]/50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
