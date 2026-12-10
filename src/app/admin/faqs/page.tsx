"use client";

import { CrudManager, Badge } from "@/components/admin/ui";

export default function AdminFaqsPage() {
  return (
    <CrudManager
      resource="faqs"
      eyebrow="Content"
      title="FAQs"
      description="Questions and answers shown on the FAQ page. Reorder with the sort field."
      newLabel="Add FAQ"
      emptyTitle="No FAQs yet"
      emptyHint="Add questions about shipping, customization and care."
      searchPlaceholder="Search questions…"
      fields={[
        { key: "question", label: "Question", required: true, span: 2 },
        { key: "answer", label: "Answer", type: "textarea", required: true, span: 3 },
        { key: "category", label: "Category", placeholder: "General" },
        { key: "sortOrder", label: "Sort order", type: "number" },
        { key: "isActive", label: "Published", type: "checkbox" },
      ]}
      columns={[
        { key: "question", label: "Question" },
        { key: "category", label: "Category" },
        {
          key: "isActive",
          label: "Status",
          render: (i) =>
            i.isActive ? <Badge tone="green">Live</Badge> : <Badge>Draft</Badge>,
        },
        { key: "sortOrder", label: "Order" },
      ]}
    />
  );
}
