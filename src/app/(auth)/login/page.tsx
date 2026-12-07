"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials");
        return;
      }
      if (data.mfaRequired) {
        router.push("/login/verify");
      } else {
        setError("The server did not request the required verification step.");
      }
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--kp-bg)] px-4">
      <div className="w-full max-w-md rounded-3xl border border-[var(--kp-soft-pink)] bg-white p-8 shadow-sm">
        <div className="text-center">
          <Image src="/logo.png" alt="K Pink Studio" width={72} height={72} className="mx-auto rounded-full" />
          <h1 className="mt-3 font-serif-display text-2xl font-semibold">
            KPink Studio Admin
          </h1>
          <p className="mt-1 text-xs text-[var(--kp-text)]/70">
            Sign in to manage products, orders, and branding
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            required
            type="email"
            placeholder="Admin Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-2xl border border-[var(--kp-soft-pink)] px-4 py-3 text-sm outline-none focus:border-[var(--kp-accent)]"
          />
          <input
            required
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-2xl border border-[var(--kp-soft-pink)] px-4 py-3 text-sm outline-none focus:border-[var(--kp-accent)]"
          />
          {error && <p className="text-xs text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[var(--kp-accent)] py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
        <div className="my-5 flex items-center gap-3 text-[10px] uppercase tracking-widest text-[var(--kp-text)]/45"><span className="h-px flex-1 bg-[var(--kp-soft-pink)]" />or<span className="h-px flex-1 bg-[var(--kp-soft-pink)]" /></div>
        <a href="/api/auth/google" className="flex w-full items-center justify-center gap-2 rounded-full border border-[var(--kp-soft-pink)] py-3 text-sm font-medium text-[var(--kp-text)] hover:bg-[var(--kp-bg)]"><span aria-hidden="true" className="font-bold text-base">G</span>Continue with Google</a>
      </div>
    </div>
  );
}
