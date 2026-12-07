"use client";

import { useState } from "react";

type TrackingResult = {
  orderNumber: string;
  orderStatus: string;
  paymentStatus: string;
  total: number;
  createdAt: string;
};

export default function OrderTrackingPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [email, setEmail] = useState("");
  const [result, setResult] = useState<TrackingResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleTrack(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch(
        `/api/orders/track?orderNumber=${encodeURIComponent(orderNumber)}&email=${encodeURIComponent(email)}`
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Order not found");
        return;
      }
      setResult(data as TrackingResult);
    } catch {
      setError("We could not check your order right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <h1 className="text-center font-serif-display text-3xl font-semibold">
        Track Your Order
      </h1>
      <form onSubmit={handleTrack} className="mt-8 space-y-4">
        <input
          required
          placeholder="Order Number (e.g. KP-20261206-A1B2)"
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
          className="w-full rounded-2xl border border-[var(--kp-soft-pink)] bg-white px-4 py-3 text-sm"
        />
        <input
          required
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-2xl border border-[var(--kp-soft-pink)] bg-white px-4 py-3 text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-[var(--kp-accent)] py-3 text-sm font-semibold text-white"
        >
          {loading ? "Checking…" : "Check Status"}
        </button>
      </form>

      {error && <p className="mt-4 text-center text-sm text-red-600">{error}</p>}

      {result && (
        <div className="mt-8 rounded-3xl border border-[var(--kp-soft-pink)] bg-white p-6">
          <p className="text-xs uppercase tracking-widest text-[var(--kp-accent)]">
            Status: {result.orderStatus}
          </p>
          <p className="mt-1 font-serif-display text-xl font-semibold">
            {result.orderNumber}
          </p>
          <p className="mt-2 text-sm">
            Total: PKR {Number(result.total).toLocaleString()} ({result.paymentStatus})
          </p>
        </div>
      )}
    </div>
  );
}
