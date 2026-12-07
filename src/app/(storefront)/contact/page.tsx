import { brandingService } from "@/services/branding.service";
import type { Metadata } from "next";

export const instant = false;
export const metadata: Metadata = {
  title: "Contact the Studio",
  description: "Get in touch with K Pink Studio in Karachi for a custom bouquet, meaningful gift or order question.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const settings = await brandingService.getSettings();

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <div className="text-center">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--kp-accent)]">
          Get in Touch
        </span>
        <h1 className="mt-2 font-serif-display text-4xl font-semibold">
          Connect With {settings.brandName}
        </h1>
        <p className="mt-3 text-sm text-[var(--kp-text)]/75">
          For custom orders, gifting inquiries, or feedback, reach out to us
          anytime.
        </p>
      </div>

      <div className="mt-10 grid gap-6 rounded-3xl border border-[var(--kp-soft-pink)] bg-white p-8 sm:grid-cols-2">
        <div>
          <h2 className="font-serif-display text-lg font-semibold">Studio</h2>
          <p className="mt-1 text-sm text-[var(--kp-text)]/75">
            {settings.locationText}
          </p>
          <p className="mt-2 text-sm text-[var(--kp-accent)]">
            {settings.contactEmail}
          </p>
        </div>
        <div>
          <h2 className="font-serif-display text-lg font-semibold">Socials</h2>
          <ul className="mt-2 space-y-1.5 text-sm">
            <li>
              <a
                href="https://www.instagram.com/kpinkstudioo/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--kp-accent)] hover:underline"
              >
                Instagram · @kpinkstudioo
              </a>
            </li>
            <li>
              <a
                href="https://www.tiktok.com/@kpinkstudio"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--kp-accent)] hover:underline"
              >
                TikTok · @kpinkstudio
              </a>
            </li>
            <li>
              <a
                href="https://www.facebook.com/share/1CKHgdDXXY/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--kp-accent)] hover:underline"
              >
                Facebook · KPink Studio
              </a>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
