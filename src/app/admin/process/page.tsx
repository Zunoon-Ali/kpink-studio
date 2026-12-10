"use client";

import { CrudManager, Badge } from "@/components/admin/ui";

export default function AdminProcessPage() {
  return (
    <CrudManager
      resource="process-steps"
      eyebrow="Website"
      title="Process Steps"
      description="The 'how it's made' cards on the homepage — ordered by sort field."
      newLabel="Add step"
      emptyTitle="No process steps yet"
      emptyHint="Describe each stage: made by hand, wrapped with care, ready to delight."
      searchPlaceholder="Search steps…"
      fields={[
        { key: "title", label: "Title", required: true, placeholder: "Made by hand" },
        { key: "description", label: "Description", type: "textarea", required: true, span: 2 },
        { key: "sortOrder", label: "Sort order", type: "number" },
        { key: "isActive", label: "Visible", type: "checkbox" },
      ]}
      columns={[
        { key: "title", label: "Title" },
        { key: "description", label: "Description" },
        { key: "sortOrder", label: "Order" },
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
