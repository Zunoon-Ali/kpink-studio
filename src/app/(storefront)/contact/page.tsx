import { brandingService } from "@/services/branding.service";
import { getSocialLinks } from "@/lib/cms";
import type { Metadata } from "next";

export const instant = false;
export const metadata: Metadata = {
  title: "Contact the Studio",
  description: "Get in touch with K Pink Studio in Karachi for a custom bouquet, meaningful gift or order question.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const [settings, socials] = await Promise.all([
    brandingService.getSettings(),
    getSocialLinks(),
  ]);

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
          {socials.length > 0 ? <ul className="mt-2 space-y-1.5 text-sm">
            {socials.map((social) => <li key={social.id}>
              <a href={social.url} target="_blank" rel="noopener noreferrer" className="text-[var(--kp-accent)] hover:underline">
                {social.platform} · {social.handle}
              </a>
            </li>)}
          </ul> : <p className="mt-2 text-sm text-[var(--kp-text)]/65">Social channels will appear here when configured.</p>}
        </div>
      </div>
    </div>
  );
}
