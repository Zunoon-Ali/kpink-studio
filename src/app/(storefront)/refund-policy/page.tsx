import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Refund & Returns Policy",
  description: "Read the K Pink Studio policy for order changes, returns and refunds on handmade gifts.",
  alternates: { canonical: "/refund-policy" },
};
export const instant = false;

export default function RefundPolicyPage() {
  return (
    <LegalPage
      title="Refund & Returns Policy"
      intro="Because our products are handmade and personalized, returns are handled with care."
    >
      <section>
        <h2>Made-to-Order &amp; Customized Items</h2>
        <p>
          Personalized and made-to-order items cannot be returned or refunded
          once production has begun, unless the item arrives damaged or
          significantly different from what was ordered.
        </p>
      </section>
      <section>
        <h2>Damaged or Incorrect Items</h2>
        <ul>
          <li>Report damage or wrong items within 48 hours of delivery.</li>
          <li>Share clear photos of the item and packaging.</li>
          <li>We will arrange a replacement or refund at our discretion.</li>
        </ul>
      </section>
      <section>
        <h2>Change of Mind</h2>
        <p>
          For ready-made (non-customized) items in unused condition, contact us
          before dispatch to request a return or exchange.
        </p>
      </section>
      <section>
        <h2>Refund Processing</h2>
        <p>
          Approved refunds are processed within 5–7 working days to the
          original payment method or as store credit, depending on the
          situation.
        </p>
      </section>
      <section>
        <h2>Contact</h2>
        <p>
          Start a return request through our{" "}
          <a href="/contact" className="text-[var(--kp-accent)] underline">
            contact page
          </a>{" "}
          with your order number.
        </p>
      </section>
    </LegalPage>
  );
}
