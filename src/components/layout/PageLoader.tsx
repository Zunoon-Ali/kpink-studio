"use client";

import { useEffect, useState } from "react";
import { LogoEmblem } from "@/components/brand/Logo";

export function PageLoader() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const seen = sessionStorage.getItem("kpink_loader_seen");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (seen || reduced) return;

    const frame = window.requestAnimationFrame(() => setVisible(true));
    sessionStorage.setItem("kpink_loader_seen", "1");
    const timer = setTimeout(() => setVisible(false), 1200);
    return () => { window.cancelAnimationFrame(frame); clearTimeout(timer); };
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[var(--maroon)] text-[var(--cream)] transition-opacity duration-500"
    >
      <div className="animate-pulse">
        <LogoEmblem size={72} />
      </div>
      <p className="mt-4 font-script text-xl text-[var(--blush-pink)]">
        Made with love...
      </p>
    </div>
  );
}
