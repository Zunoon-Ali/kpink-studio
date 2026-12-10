"use client";

import { CrudManager, Badge } from "@/components/admin/ui";

export default function AdminSocialPage() {
  return (
    <CrudManager
      resource="social-links"
      eyebrow="Website"
      title="Social Links"
      description="Social profiles shown in the footer and used for the Instagram strip."
      newLabel="Add social link"
      emptyTitle="No social links yet"
      emptyHint="Add Instagram, TikTok, Facebook and more."
      searchPlaceholder="Search platforms…"
      fields={[
        { key: "platform", label: "Platform", required: true, placeholder: "Instagram" },
        { key: "handle", label: "Handle", required: true, placeholder: "@kpinkstudioo" },
        { key: "url", label: "Profile URL", required: true, placeholder: "https://…" },
        { key: "sortOrder", label: "Sort order", type: "number" },
        { key: "isActive", label: "Visible", type: "checkbox" },
      ]}
      columns={[
        { key: "platform", label: "Platform" },
        { key: "handle", label: "Handle" },
        { key: "url", label: "URL" },
        {
          key: "isActive",
          label: "Status",
          render: (i) =>
            i.isActive ? <Badge tone="green">Live</Badge> : <Badge>Hidden</Badge>,
        },
      ]}
    />
  );
}
