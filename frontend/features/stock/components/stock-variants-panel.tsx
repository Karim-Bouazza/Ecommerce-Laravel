"use client"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { UpdateVariantStockDialog } from "@/features/stock/components/update-variant-stock-dialog"
import { useStockDetail } from "@/features/stock/hooks/use-stock-detail"

type StockVariantsPanelProps = {
  productId: number
  productName: string
  warehouseId?: number
}

export function StockVariantsPanel({ productId, productName, warehouseId }: StockVariantsPanelProps) {
  const { data, isPending, isError, refetch, isFetching } = useStockDetail(productId, warehouseId)
  const variants = data?.variants ?? []

  return (
    <div
      role="region"
      aria-label={`Variantes de ${productName}`}
      className="animate-in fade-in-0 slide-in-from-top-1 px-4 py-3 duration-200 motion-reduce:animate-none sm:px-6"
    >
      <div className="max-w-xl overflow-hidden rounded-lg border bg-background">
        <div className="grid grid-cols-[1fr_7rem_3rem] items-center border-b bg-muted/50 px-3 py-2 text-xs font-medium text-muted-foreground">
          <span>Variante</span>
          <span className="text-center">Stock interne</span>
          <span className="sr-only">Action</span>
        </div>

        {isPending ? (
          <div className="flex flex-col gap-2 p-3" aria-busy="true">
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-3/4" />
          </div>
        ) : isError ? (
          <div className="flex items-center justify-between gap-3 px-3 py-3 text-sm">
            <span className="text-destructive">Impossible de charger les variantes.</span>
            <Button type="button" variant="outline" size="sm" disabled={isFetching} onClick={() => refetch()}>
              Réessayer
            </Button>
          </div>
        ) : variants.length === 0 ? (
          <p className="px-3 py-3 text-sm text-muted-foreground">Aucune variante.</p>
        ) : (
          <ul>
            {variants.map((variant) => (
              <li
                key={variant.id}
                className="grid grid-cols-[1fr_7rem_3rem] items-center border-b px-3 py-2 text-sm last:border-b-0"
              >
                <span className="flex items-center gap-2">
                  <span className="font-medium">{variant.label}</span>
                  {variant.stock_interne === 0 && (
                    <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive">
                      Rupture
                    </span>
                  )}
                </span>
                <span className="text-center tabular-nums">{variant.stock_interne}</span>
                <span className="flex justify-center">
                  {variant.stock_id !== null && (
                    <UpdateVariantStockDialog
                      stockId={variant.stock_id}
                      productName={productName}
                      variantLabel={variant.label}
                      currentStock={variant.stock_interne}
                    />
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
