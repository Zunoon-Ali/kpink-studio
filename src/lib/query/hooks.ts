"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/keys";

export interface PagedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

async function apiFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export function useAdminResource<T>(
  resource: string,
  params: Record<string, string | number | undefined> = {},
  options?: Partial<UseQueryOptions<PagedResult<T>, Error>>
) {
  const clean = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== "")
  );
  return useQuery<PagedResult<T>, Error>({
    queryKey: queryKeys.admin.resource(resource, clean),
    queryFn: () =>
      apiFetch<PagedResult<T>>(
        `/api/admin/${resource}?${new URLSearchParams(
          Object.entries(clean).map(([k, v]) => [k, String(v)])
        )}`
      ),
    ...options,
  });
}

export function useAdminList<T>(
  resource: string,
  options?: Partial<UseQueryOptions<{ items: T[] }, Error>>
) {
  return useQuery<{ items: T[] }, Error>({
    queryKey: queryKeys.admin.resource(resource, { all: 1 }),
    queryFn: () =>
      apiFetch<{ items: T[] }>(`/api/admin/${resource}?all=1`),
    staleTime: 60_000,
    ...options,
  });
}

export function useResourceMutation(resource: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { method: "POST" | "PATCH" | "DELETE"; id?: string; body?: unknown }) => {
      const url = vars.id
        ? `/api/admin/${resource}?id=${encodeURIComponent(vars.id)}`
        : `/api/admin/${resource}`;
      return apiFetch(url, {
        method: vars.method,
        body: vars.body === undefined ? undefined : JSON.stringify(vars.body),
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", resource] });
    },
  });
}
