"use client";

import { CrudManager, Badge } from "@/components/admin/ui";

export default function AdminCollectionsPage() {
  return (
    <CrudManager
      resource="collections"
      eyebrow="Catalog"
      title="Collections"
      description="Curated worlds of products — featured collections appear on the homepage."
      newLabel="Add collection"
      emptyTitle="No collections yet"
      emptyHint="Create collections to group products into giftable stories."
      searchPlaceholder="Search collections…"
      fields={[
        { key: "name", label: "Name", required: true },
        { key: "slug", label: "Slug", required: true, help: "Auto-filled from the name" },
        { key: "description", label: "Description", type: "textarea", span: 2 },
        { key: "bannerUrl", label: "Banner image", type: "image", span: 2 },
        { key: "seoTitle", label: "SEO title" },
        { key: "seoDesc", label: "SEO description" },
        { key: "sortOrder", label: "Sort order", type: "number" },
        { key: "isFeatured", label: "Feature on home", type: "checkbox" },
        { key: "isActive", label: "Visible in shop", type: "checkbox" },
      ]}
      columns={[
        { key: "name", label: "Name" },
        { key: "slug", label: "Slug" },
        {
          key: "isFeatured",
          label: "Featured",
          render: (i) => (i.isFeatured ? <Badge tone="pink">Featured</Badge> : "—"),
        },
        {
          key: "isActive",
          label: "Status",
          render: (i) =>
            i.isActive ? <Badge tone="green">Active</Badge> : <Badge>Hidden</Badge>,
        },
      ]}
    />
  );
}
