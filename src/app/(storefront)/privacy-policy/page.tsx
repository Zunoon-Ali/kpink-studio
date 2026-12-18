import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Learn how K Pink Studio handles information used for orders, delivery and customer support.",
  alternates: { canonical: "/privacy-policy" },
};
export const instant = false;

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro="We respect your privacy. This policy explains what information we collect when you shop with KPink Studio and how we use it."
    >
      <section>
        <h2>Information We Collect</h2>
        <ul>
          <li>Name, email address, phone number, and delivery address you provide at checkout.</li>
          <li>Order details including items purchased, customization notes, and payment method (Cash on Delivery).</li>
          <li>
            Basic technical data such as browser type and pages visited, used only to improve
            the shopping experience.
          </li>
        </ul>
      </section>
      <section>
        <h2>How We Use Your Information</h2>
        <ul>
          <li>To process and deliver your orders.</li>
          <li>To contact you about your order, delivery, or customization.</li>
          <li>To improve our products, collections, and website.</li>
        </ul>
        <p>
          We do not sell your personal information to third parties.
        </p>
      </section>
      <section>
        <h2>Store Visit Statistics</h2>
        <p>
          We count visits to public pages to understand whether people are finding the shop and which pages are useful. For this count, the server creates a protected pseudonymous identifier from network and browser signals; raw IP addresses and page query strings are not stored in the visitor analytics table. These analytics records are automatically removed after 30 days. We do not use a visitor's IP address to discover their email address or phone number. Contact details are available to us only when you provide them, for example with an order or contact request.
        </p>
      </section>
      <section>
        <h2>Data Security</h2>
        <p>
          We take reasonable steps to protect your information. Payment is handled
          on delivery, so we never store card or banking credentials.
        </p>
      </section>
      <section>
        <h2>Contact</h2>
        <p>
          Questions about this policy? Reach us through our{" "}
          <a href="/contact" className="text-[var(--kp-accent)] underline">
            contact page
          </a>
          .
        </p>
      </section>
    </LegalPage>
  );
}
