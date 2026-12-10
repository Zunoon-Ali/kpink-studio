import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Shipping Policy",
  description: "Find shipping, delivery and order dispatch information for K Pink Studio gifts in Pakistan.",
  alternates: { canonical: "/shipping-policy" },
};
export const instant = false;

export default function ShippingPolicyPage() {
  return (
    <LegalPage
      title="Shipping Policy"
      intro="We deliver handmade gifts across Pakistan with care."
    >
      <section>
        <h2>Delivery Areas</h2>
        <p>
          We currently deliver within Pakistan. Delivery is available in major
          cities including Karachi, Lahore, Islamabad, Rawalpindi, Faisalabad,
          and Multan, with wider coverage on request.
        </p>
      </section>
      <section>
        <h2>Delivery Time</h2>
        <ul>
          <li>Standard products: 3–7 working days after order confirmation.</li>
          <li>Made-to-order and customized pieces: 7–14 working days.</li>
          <li>Remote areas may take slightly longer.</li>
        </ul>
      </section>
      <section>
        <h2>Delivery Fees</h2>
        <p>
          Delivery charges are confirmed on WhatsApp after we check your delivery
          location. No delivery fee is added to the online checkout total.
        </p>
      </section>
      <section>
        <h2>Order Tracking</h2>
        <p>
          Once your order ships, you can track it anytime using your order
          number and email on our{" "}
          <a href="/order-tracking" className="text-[var(--kp-accent)] underline">
            order tracking page
          </a>
          .
        </p>
      </section>
      <section>
        <h2>Damaged or Lost Parcels</h2>
        <p>
          If your order arrives damaged or is lost in transit, contact us
          within 48 hours with photos and your order number so we can resolve
          it quickly.
        </p>
      </section>
    </LegalPage>
  );
}
