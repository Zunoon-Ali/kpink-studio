"use client";

import { CrudManager, Badge } from "@/components/admin/ui";

export default function AdminBannersPage() {
  return (
    <CrudManager
      resource="banners"
      eyebrow="Content"
      title="Banners"
      description="Promotional banners with scheduling. Active banners inside their date window can appear on the storefront."
      newLabel="Add banner"
      emptyTitle="No banners yet"
      emptyHint="Create announcement or campaign banners."
      searchPlaceholder="Search banners…"
      fields={[
        { key: "title", label: "Title", required: true },
        { key: "description", label: "Description", type: "textarea", span: 2 },
        { key: "desktopUrl", label: "Desktop image URL", required: true, span: 2, help: "Use Upload in other sections or paste an /uploads/ path" },
        { key: "mobileUrl", label: "Mobile image URL (optional)", span: 2 },
        { key: "ctaLabel", label: "Button label" },
        { key: "ctaHref", label: "Button link" },
        { key: "startsAt", label: "Starts at", type: "date" },
        { key: "endsAt", label: "Ends at", type: "date" },
        { key: "sortOrder", label: "Sort order", type: "number" },
        { key: "isActive", label: "Active", type: "checkbox" },
      ]}
      columns={[
        { key: "title", label: "Title" },
        { key: "ctaLabel", label: "CTA" },
        { key: "startsAt", label: "Starts", render: (i) => (i.startsAt ? String(i.startsAt).slice(0, 10) : "—") },
        { key: "endsAt", label: "Ends", render: (i) => (i.endsAt ? String(i.endsAt).slice(0, 10) : "—") },
        {
          key: "isActive",
          label: "Status",
          render: (i) =>
            i.isActive ? <Badge tone="green">Active</Badge> : <Badge>Off</Badge>,
        },
      ]}
    />
  );
}
