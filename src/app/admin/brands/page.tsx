"use client";

import { Badge, CrudManager } from "@/components/admin/ui";

export default function AdminBrandsPage() {
  return (
    <CrudManager
      resource="brands"
      eyebrow="Catalog"
      title="Brands"
      description="Manage the makers and brand labels associated with products."
      newLabel="Add brand"
      emptyTitle="No brands yet"
      emptyHint="Create a brand, then assign it to products."
      searchPlaceholder="Search brands…"
      fields={[
        { key: "name", label: "Name", required: true },
        { key: "slug", label: "Slug", required: true, help: "Auto-filled from the name" },
        { key: "description", label: "Description", type: "textarea", span: 2 },
        { key: "logoUrl", label: "Logo image", type: "image" },
        { key: "bannerUrl", label: "Brand banner", type: "image" },
        { key: "sortOrder", label: "Sort order", type: "number" },
        { key: "seoTitle", label: "SEO title" },
        { key: "seoDesc", label: "SEO description", type: "textarea", span: 2 },
        { key: "isActive", label: "Visible", type: "checkbox" },
      ]}
      columns={[
        { key: "name", label: "Brand" },
        { key: "slug", label: "Slug" },
        { key: "isActive", label: "Status", render: (item) => item.isActive ? <Badge tone="green">Active</Badge> : <Badge>Hidden</Badge> },
        { key: "sortOrder", label: "Order" },
      ]}
    />
  );
}
