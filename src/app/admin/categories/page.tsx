"use client";

import { CrudManager, Badge } from "@/components/admin/ui";

export default function AdminCategoriesPage() {
  return (
    <CrudManager
      resource="categories"
      eyebrow="Catalog"
      title="Categories"
      description="Organize products into browsable categories shown across the storefront."
      newLabel="Add category"
      emptyTitle="No categories yet"
      emptyHint="Create categories like Bouquets, Crochet Corner or Keepsakes."
      searchPlaceholder="Search categories…"
      fields={[
        { key: "name", label: "Name", required: true },
        { key: "slug", label: "Slug", required: true, help: "Auto-filled from the name" },
        { key: "description", label: "Description", type: "textarea", span: 2 },
        { key: "imageUrl", label: "Image", type: "image", span: 2 },
        { key: "sortOrder", label: "Sort order", type: "number" },
        { key: "isActive", label: "Visible in shop", type: "checkbox" },
      ]}
      columns={[
        { key: "name", label: "Name" },
        { key: "slug", label: "Slug" },
        {
          key: "isActive",
          label: "Status",
          render: (i) =>
            i.isActive ? <Badge tone="green">Active</Badge> : <Badge>Hidden</Badge>,
        },
        { key: "sortOrder", label: "Order" },
      ]}
    />
  );
}
