import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Review the terms for using the K Pink Studio shop and placing an order.",
  alternates: { canonical: "/terms" },
};
export const instant = false;

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      intro="By placing an order with KPink Studio, you agree to the following terms."
    >
      <section>
        <h2>Products &amp; Handmade Items</h2>
        <p>
          Our products are handmade in small batches. Because each piece is
          crafted by hand, minor variations in colour, size, or finish are
          expected and are part of their charm.
        </p>
      </section>
      <section>
        <h2>Orders &amp; Payment</h2>
        <ul>
          <li>We accept Cash on Delivery (COD) and bank transfer.</li>
          <li>Orders are confirmed after our team reviews stock and customization details.</li>
          <li>Prices and availability may change without notice.</li>
        </ul>
      </section>
      <section>
        <h2>Customization</h2>
        <p>
          Personalization requests are handmade to order and may take longer to
          deliver. Please double-check names, colours, and messages before
          placing your order.
        </p>
      </section>
      <section>
        <h2>Limitation of Liability</h2>
        <p>
          KPink Studio is not liable for delays caused by couriers, weather, or
          circumstances beyond our control.
        </p>
      </section>
      <section>
        <h2>Contact</h2>
        <p>
          Questions? Visit our{" "}
          <a href="/contact" className="text-[var(--kp-accent)] underline">
            contact page
          </a>
          .
        </p>
      </section>
    </LegalPage>
  );
}
