"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string>("");
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isTouch || reduced) return;

    const enableFrame = window.requestAnimationFrame(() => setEnabled(true));

    const onMove = (e: MouseEvent) => {
      if (!cursorRef.current) return;
      gsap.to(cursorRef.current, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.18,
        ease: "power3.out",
      });

      const target = (e.target as HTMLElement | null)?.closest("[data-cursor]");
      setLabel(target?.getAttribute("data-cursor") ?? "");
    };

    window.addEventListener("mousemove", onMove);
    return () => {
      window.cancelAnimationFrame(enableFrame);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className={`pointer-events-none fixed left-0 top-0 z-[9999] -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-200 ${
        label
          ? "flex h-12 w-12 items-center justify-center bg-[var(--maroon)] text-[10px] font-semibold uppercase tracking-wider text-[var(--cream)] shadow-lg"
          : "h-3 w-3 bg-[var(--rose-pink)]/80"
      }`}
    >
      {label}
    </div>
  );
}
