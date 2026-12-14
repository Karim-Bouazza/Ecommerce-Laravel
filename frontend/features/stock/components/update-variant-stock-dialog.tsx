"use client"

import * as React from "react"
import { Pencil } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useAdjustStockRow } from "@/features/stock/hooks/use-adjust-stock-row"

type UpdateVariantStockDialogProps = {
  stockId: number
  productName: string
  variantLabel: string
  currentStock: number
}

export function UpdateVariantStockDialog({
  stockId,
  productName,
  variantLabel,
  currentStock,
}: UpdateVariantStockDialogProps) {
  const [open, setOpen] = React.useState(false)
  const { form, onSubmit, isSubmitting } = useAdjustStockRow(stockId, () => setOpen(false))
  const { register, reset, formState: { errors } } = form

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen)
        if (nextOpen) {
          reset({ adjustment: 0 })
        }
      }}
    >
      <DialogTrigger
        render={<Button variant="ghost" size="icon" aria-label={`Modifier le stock de ${variantLabel}`} />}
      >
        <Pencil className="size-4" />
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={onSubmit} noValidate>
          <DialogHeader>
            <DialogTitle>Mettre à jour le stock de la variante</DialogTitle>
          </DialogHeader>

          <p className="pb-2 text-sm font-medium">
            {productName} — {variantLabel}
          </p>

          <FieldGroup className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor={`variant-stock-current-${stockId}`}>Stock Actuel</FieldLabel>
              <Input id={`variant-stock-current-${stockId}`} value={currentStock} disabled />
            </Field>

            <Field data-invalid={!!errors.adjustment}>
              <FieldLabel htmlFor={`variant-stock-adjustment-${stockId}`}>Nouvelle Quantité</FieldLabel>
              <Input
                id={`variant-stock-adjustment-${stockId}`}
                type="number"
                aria-invalid={!!errors.adjustment}
                {...register("adjustment", { valueAsNumber: true })}
              />
              <FieldError errors={errors.adjustment ? [errors.adjustment] : undefined} />
            </Field>
          </FieldGroup>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Fermer
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Enregistrement…" : "Enregistrer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
