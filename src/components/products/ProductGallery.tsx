"use client";

import Image from "next/image";
import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { productVideoSource } from "@/lib/media/video-source";

export type GalleryItem = {
  url: string;
  altText: string;
  brightness: number;
  contrast: number;
  saturation: number;
};

export function ProductGallery({ images, title }: { images: GalleryItem[]; title: string }) {
  const [active, setActive] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const media = images[active];
  if (!media) return <div className="flex aspect-square items-center justify-center rounded-3xl border border-[var(--kp-soft-pink)] bg-[var(--kp-cream)] text-sm">{title}</div>;
  const isVideo = media.altText.startsWith("[video]");
  const altText = media.altText.replace(/^\[video\]\s?/, "");
  const filter = `brightness(${media.brightness}%) contrast(${media.contrast}%) saturate(${media.saturation}%)`;
  const videoSource = isVideo ? productVideoSource(media.url) : null;

  return (
    <div className={images.length > 1 ? "grid grid-cols-[4.25rem_minmax(0,1fr)] items-start gap-2 sm:grid-cols-[5.25rem_minmax(0,1fr)] sm:gap-3" : "block"}>
      {images.length > 1 && <div className="gallery-thumbnails flex max-h-[min(80vh,42rem)] flex-col gap-2 overflow-y-auto overscroll-contain pr-1" aria-label="Product image gallery">
        {(showAll ? images : images.slice(0, 5)).map((item, index) => <button key={`${item.url}-${index}`} type="button" aria-label={`View ${item.altText.replace(/^\[video\]\s?/, "") || (item.altText.startsWith("[video]") ? "product video" : `image ${index + 1}`)} — ${index + 1} of ${images.length}`} aria-pressed={index === active} onClick={() => setActive(index)} className={`relative aspect-[3/4] w-full shrink-0 overflow-hidden rounded-xl border bg-[var(--kp-cream)] transition-shadow ${index === active ? "border-[var(--kp-accent)] ring-2 ring-[var(--kp-accent)]/25" : "border-[var(--kp-soft-pink)] hover:border-[var(--kp-accent)]/60"}`}>
          {item.altText.startsWith("[video]") ? <span className="flex h-full items-center justify-center text-[10px] font-semibold text-[var(--kp-accent)]">VIDEO</span> : <Image src={item.url} alt="" fill sizes="80px" unoptimized={item.url.startsWith("http://") || item.url.startsWith("https://")} style={{ filter: `brightness(${item.brightness}%) contrast(${item.contrast}%) saturate(${item.saturation}%)` }} className="object-contain p-1" />}
        </button>)}
        {images.length > 5 && <button type="button" onClick={() => setShowAll((value) => !value)} className="sticky bottom-0 inline-flex min-h-10 w-full shrink-0 items-center justify-center gap-1 rounded-lg border border-[var(--kp-soft-pink)] bg-white/95 px-1 text-[10px] font-semibold text-[var(--kp-accent)] shadow-sm" aria-expanded={showAll}>
          {showAll ? <>Less <ChevronUp size={13}/></> : <>+{images.length - 5} more <ChevronDown size={13}/></>}
        </button>}
      </div>}
      <div className={`relative aspect-[4/5] min-w-0 overflow-hidden rounded-3xl border border-[var(--kp-soft-pink)] bg-[var(--kp-cream)] shadow-sm ${images.length > 1 ? "col-start-2 row-start-1" : ""}`}>
        {videoSource?.kind === "embed" ? <iframe src={videoSource.src} title={altText || `${title} product video`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen loading="lazy" referrerPolicy="strict-origin-when-cross-origin" className="h-full w-full border-0" />
          : videoSource?.kind === "file" ? <video src={videoSource.src} controls playsInline preload="metadata" aria-label={altText || `${title} product video`} className="h-full w-full object-contain" />
            : isVideo ? <div className="flex h-full items-center justify-center p-6 text-center text-sm text-[var(--kp-text)]/70">This video link is unavailable.</div>
              : <Image src={media.url} alt={altText || title} fill sizes="(max-width: 768px) 80vw, 45vw" unoptimized={media.url.startsWith("http://") || media.url.startsWith("https://")} style={{ filter }} className="object-contain p-2 sm:p-5" priority />}
      </div>
    </div>
  );
}
