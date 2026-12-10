"use client";

import { CrudManager, Badge } from "@/components/admin/ui";

export default function AdminNavigationPage() {
  return (
    <CrudManager
      resource="navigation"
      eyebrow="Website"
      title="Navigation"
      description="Header and footer menu links. Drag order via the sort field."
      newLabel="Add link"
      emptyTitle="No menu links yet"
      emptyHint="Add links like Shop, Collections, Our Story, Contact."
      searchPlaceholder="Search links…"
      fields={[
        { key: "label", label: "Label", required: true },
        { key: "href", label: "URL / path", required: true, placeholder: "/products or https://…" },
        {
          key: "location",
          label: "Location",
          type: "select",
          options: [
            { value: "header", label: "Header menu" },
            { value: "footer", label: "Footer menu" },
          ],
        },
        { key: "sortOrder", label: "Sort order", type: "number" },
        { key: "isActive", label: "Visible", type: "checkbox" },
      ]}
      columns={[
        { key: "label", label: "Label" },
        { key: "href", label: "Link" },
        {
          key: "location",
          label: "Location",
          render: (i) => (
            <Badge tone={i.location === "header" ? "pink" : "neutral"}>
              {String(i.location)}
            </Badge>
          ),
        },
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
