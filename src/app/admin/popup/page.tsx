"use client";

import { CrudManager, Badge } from "@/components/admin/ui";

export default function AdminPopupPage() {
  return (
    <CrudManager
      resource="popup"
      eyebrow="Promotions"
      title="Popup Campaigns"
      description="Exclusive offer popups shown to storefront visitors after a configurable delay."
      newLabel="Add campaign"
      emptyTitle="No popup campaigns"
      emptyHint="Create a welcome offer or announcement popup."
      searchPlaceholder="Search campaigns…"
      fields={[
        { key: "title", label: "Title", required: true },
        { key: "description", label: "Description", type: "textarea", span: 2 },
        { key: "imageUrl", label: "Image", type: "image", span: 2 },
        { key: "ctaLabel", label: "Button label", placeholder: "Shop the offer" },
        { key: "ctaHref", label: "Button link", placeholder: "/collections" },
        { key: "couponCode", label: "Coupon code (optional)", placeholder: "WELCOME10" },
        { key: "delaySeconds", label: "Show after (seconds)", type: "number", help: "Default 30" },
        { key: "frequencyDays", label: "Show again after (days)", type: "number", help: "0 = every visit" },
        { key: "startsAt", label: "Starts at", type: "date" },
        { key: "endsAt", label: "Ends at", type: "date" },
        { key: "sortOrder", label: "Sort order", type: "number" },
        { key: "isActive", label: "Active", type: "checkbox" },
      ]}
      columns={[
        { key: "title", label: "Title" },
        { key: "couponCode", label: "Coupon", render: (i) => i.couponCode ? String(i.couponCode) : "—" },
        { key: "delaySeconds", label: "Delay", render: (i) => `${i.delaySeconds ?? 30}s` },
        {
          key: "isActive",
          label: "Status",
          render: (i) =>
            i.isActive ? <Badge tone="green">Live</Badge> : <Badge>Off</Badge>,
        },
      ]}
    />
  );
}
