"use client";

import { CrudManager, Badge } from "@/components/admin/ui";

export default function AdminTestimonialsPage() {
  return (
    <CrudManager
      resource="testimonials"
      eyebrow="Content"
      title="Testimonials"
      description="Kind words from customers, shown on the homepage and review sections."
      newLabel="Add testimonial"
      emptyTitle="No testimonials yet"
      emptyHint="Add real customer quotes — only published ones appear publicly."
      searchPlaceholder="Search testimonials…"
      fields={[
        { key: "customerName", label: "Customer name", required: true },
        { key: "roleOrCity", label: "City / role", placeholder: "Karachi" },
        { key: "quote", label: "Quote", type: "textarea", required: true, span: 3 },
        { key: "rating", label: "Rating (1–5)", type: "number" },
        { key: "sortOrder", label: "Sort order", type: "number" },
        { key: "isFeatured", label: "Featured", type: "checkbox" },
        { key: "isPublished", label: "Published", type: "checkbox" },
      ]}
      columns={[
        { key: "customerName", label: "Customer" },
        { key: "roleOrCity", label: "City" },
        {
          key: "rating",
          label: "Rating",
          render: (i) => `${i.rating ?? 5} ★`,
        },
        {
          key: "isPublished",
          label: "Status",
          render: (i) =>
            i.isPublished ? <Badge tone="green">Live</Badge> : <Badge>Draft</Badge>,
        },
      ]}
    />
  );
}
