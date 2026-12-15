"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Download, X } from "lucide-react";

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

const subscribeToInstallState = (callback: () => void) => {
  const media = window.matchMedia("(display-mode: standalone)");
  media.addEventListener("change", callback);
  window.addEventListener("appinstalled", callback);
  return () => {
    media.removeEventListener("change", callback);
    window.removeEventListener("appinstalled", callback);
  };
};
const getInstallState = () => window.matchMedia("(display-mode: standalone)").matches || ("standalone" in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone));
const getServerInstallState = () => false;
const subscribeToUserAgent = () => () => {};
const getAppleMobile = () => /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const getServerAppleMobile = () => false;

export function PwaInstallButton() {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [acceptedInstall, setAcceptedInstall] = useState(false);
  const [instructions, setInstructions] = useState(false);
  const installed = useSyncExternalStore(subscribeToInstallState, getInstallState, getServerInstallState) || acceptedInstall;
  const isAppleMobile = useSyncExternalStore(subscribeToUserAgent, getAppleMobile, getServerAppleMobile);

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as InstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
    };
  }, []);

  async function install() {
    if (!promptEvent) {
      setInstructions(true);
      return;
    }
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice.outcome === "accepted") setAcceptedInstall(true);
    setPromptEvent(null);
  }

  if (installed) return null;

  return <>
    <button type="button" onClick={() => void install()} className="fixed bottom-4 left-4 z-40 inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--gold-light)]/60 bg-[var(--burgundy)] px-4 text-xs font-semibold text-[var(--cream)] shadow-xl transition hover:-translate-y-0.5 hover:bg-[var(--maroon)]" aria-label="Install KPink Studio app">
      <Download size={15} aria-hidden="true" /> <span>Install KPink</span>
    </button>
    {instructions && <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/45 p-4 sm:items-center" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setInstructions(false); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="pwa-install-title" className="w-full max-w-md rounded-3xl border border-[var(--gold)]/40 bg-[var(--cream)] p-6 text-[var(--dark-brown)] shadow-2xl">
        <div className="flex items-start justify-between gap-4"><div><p className="text-[10px] font-semibold uppercase tracking-[.2em] text-[var(--gold)]">Take the studio with you</p><h2 id="pwa-install-title" className="mt-2 font-display text-2xl text-[var(--maroon)]">Install KPink Studio</h2></div><button type="button" onClick={() => setInstructions(false)} aria-label="Close install instructions" className="rounded-full p-2 hover:bg-black/5"><X size={17}/></button></div>
        <p className="mt-3 text-sm leading-6">Add the shop to your home screen for an app-style shortcut.</p>
        {isAppleMobile ? <p className="mt-3 rounded-2xl bg-white/80 p-4 text-sm leading-6">In Safari, tap <strong>Share</strong>, then choose <strong>Add to Home Screen</strong> and confirm.</p> : <p className="mt-3 rounded-2xl bg-white/80 p-4 text-sm leading-6">Open your browser menu and choose <strong>Install app</strong> or <strong>Add to Home Screen</strong>. Confirm the prompt to add KPink Studio to your device.</p>}
        <button type="button" onClick={() => setInstructions(false)} className="mt-5 w-full rounded-full bg-[var(--maroon)] py-3 text-sm font-semibold text-white">Got it</button>
      </section>
    </div>}
  </>;
}
