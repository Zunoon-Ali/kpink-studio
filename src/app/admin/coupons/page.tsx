"use client";

import { CrudManager, Badge } from "@/components/admin/ui";

export default function AdminCouponsPage() {
  return (
    <CrudManager
      resource="coupons"
      eyebrow="Promotions"
      title="Coupons & Discounts"
      description="Percentage, fixed-amount and free-delivery coupons with usage limits."
      newLabel="Add coupon"
      emptyTitle="No coupons yet"
      emptyHint="Create discount codes customers can apply at checkout."
      searchPlaceholder="Search coupon codes…"
      fields={[
        { key: "code", label: "Code", required: true, placeholder: "WELCOME10", transform: (v) => String(v).toUpperCase() },
        { key: "description", label: "Description", type: "textarea", span: 2 },
        {
          key: "discountType",
          label: "Discount type",
          type: "select",
          options: [
            { value: "PERCENTAGE", label: "Percentage off" },
            { value: "FIXED_AMOUNT", label: "Fixed amount off (PKR)" },
            { value: "FREE_DELIVERY", label: "Free delivery" },
          ],
        },
        { key: "discountValue", label: "Value", type: "number", required: true, help: "% for percentage, PKR for fixed" },
        { key: "minOrderValue", label: "Min order (PKR)", type: "number" },
        { key: "maxDiscount", label: "Max discount (PKR)", type: "number" },
        { key: "usageLimit", label: "Total usage limit", type: "number" },
        { key: "perCustomerLimit", label: "Per customer limit", type: "number" },
        { key: "startsAt", label: "Starts at", type: "date" },
        { key: "expiresAt", label: "Expires at", type: "date" },
        { key: "isActive", label: "Active", type: "checkbox" },
      ]}
      columns={[
        { key: "code", label: "Code", render: (i) => <span className="font-mono font-semibold">{String(i.code)}</span> },
        {
          key: "discountType",
          label: "Type",
          render: (i) =>
            i.discountType === "PERCENTAGE"
              ? `${i.discountValue}%`
              : i.discountType === "FIXED_AMOUNT"
                ? `PKR ${Number(i.discountValue).toLocaleString()}`
                : "Free delivery",
        },
        { key: "usedCount", label: "Used", render: (i) => `${i.usedCount ?? 0}${i.usageLimit ? ` / ${i.usageLimit}` : ""}` },
        { key: "expiresAt", label: "Expires", render: (i) => (i.expiresAt ? String(i.expiresAt).slice(0, 10) : "—") },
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
