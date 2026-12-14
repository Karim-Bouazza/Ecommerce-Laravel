"use client"

import { useQuery } from "@tanstack/react-query"

import { getStockDetail } from "@/features/stock/api/stock-api"

export function useStockDetail(productId: number, warehouseId?: number) {
  return useQuery({
    queryKey: ["stock", "detail", productId, warehouseId],
    queryFn: () => getStockDetail(productId, warehouseId),
  })
}
