export const queryKeys = {
  admin: {
    all: ["admin"] as const,
    resource: (name: string, params?: Record<string, unknown>) =>
      ["admin", name, params ?? {}] as const,
  },
  public: {
    products: (filters?: Record<string, unknown>) => ["public", "products", filters ?? {}] as const,
    product: (slug: string) => ["public", "product", slug] as const,
    collections: () => ["public", "collections"] as const,
    blogs: () => ["public", "blogs"] as const,
  },
} as const;
