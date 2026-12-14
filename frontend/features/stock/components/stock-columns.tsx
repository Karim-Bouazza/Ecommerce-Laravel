"use client"

import type { ColumnDef } from "@tanstack/react-table"
import { ChevronRight } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { formatPrice } from "@/shared/lib/format-price"
import { UpdateStockDialog } from "@/features/stock/components/update-stock-dialog"
import type { StockItem } from "@/features/stock/types"

export function getStockColumns(warehouseId: number): ColumnDef<StockItem>[] {
  return [
    {
      id: "expander",
      header: () => <span className="sr-only">Variantes</span>,
      cell: ({ row }) => {
        if (!row.getCanExpand()) return null

        const expanded = row.getIsExpanded()
        const label = `${expanded ? "Masquer" : "Afficher"} les variantes de ${row.original.name}`

        return (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={label}
            aria-expanded={expanded}
            aria-controls={`expanded-row-${row.id}`}
            title={label}
            className="cursor-pointer"
            onClick={row.getToggleExpandedHandler()}
          >
            <ChevronRight
              className={cn(
                "size-4 transition-transform duration-200 motion-reduce:transition-none",
                expanded && "rotate-90"
              )}
            />
          </Button>
        )
      },
      meta: { className: "w-12" },
    },
    {
      accessorKey: "image",
      header: "Image",
      cell: ({ row }) =>
        row.original.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={row.original.image}
            alt={row.original.name}
            className="mx-auto size-10 rounded-md object-cover"
          />
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      accessorKey: "name",
      header: "Nom du produit",
    },
    {
      accessorKey: "stock_interne",
      header: "Stock interne",
      cell: ({ row }) => (
        <div className="flex flex-col items-center">
          <span>{row.original.stock_interne}</span>
          <span className="text-xs text-muted-foreground">
            {row.original.stock_reserve} Réservé
          </span>
        </div>
      ),
    },
    {
      accessorKey: "stock_en_livraison",
      header: "Stock en livraison",
      cell: ({ row }) => (
        <div className="flex flex-col items-center">
          <span>{row.original.stock_en_livraison}</span>
          <span className="text-xs text-muted-foreground">
            {row.original.stock_en_retour} En retour
          </span>
        </div>
      ),
    },
    {
      accessorKey: "confirme_sans_stock",
      header: "Confirmé sans stock",
    },
    {
      accessorKey: "vendu",
      header: "Vendu",
    },
    {
      accessorKey: "purchase_price",
      header: "Prix d'achat",
      cell: ({ row }) =>
        formatPrice(row.original.purchase_price) ?? <span className="text-muted-foreground">—</span>,
    },
    {
      accessorKey: "valeur_du_stock",
      header: "Valeur du stock",
      cell: ({ row }) =>
        formatPrice(row.original.valeur_du_stock) ?? <span className="text-muted-foreground">—</span>,
    },
    {
      accessorKey: "valeur_en_livraison",
      header: "Valeur en livraison",
      cell: ({ row }) => formatPrice(row.original.valeur_en_livraison),
    },
    {
      id: "actions",
      header: "Action",
      cell: ({ row }) =>
        row.original.has_variants ? null : (
          <div className="flex items-center justify-center gap-1">
            <UpdateStockDialog product={row.original} warehouseId={warehouseId} />
          </div>
        ),
      meta: { sticky: "right", stickyWidth: 72, className: "min-w-[72px]" },
    },
  ]
}
