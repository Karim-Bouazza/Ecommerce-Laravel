"use client"

import { useQuery } from "@tanstack/react-query"

import { getProduct } from "@/features/products/api/product-api"

export function useProduct(id: number, enabled: boolean) {
  return useQuery({
    queryKey: ["products", "detail", id],
    queryFn: () => getProduct(id),
    enabled,
    staleTime: 0,
  })
}
