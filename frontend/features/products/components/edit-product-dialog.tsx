"use client";

import * as React from "react";
import { Pencil } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useProduct } from "@/features/products/hooks/use-product";
import { useUpdateProduct } from "@/features/products/hooks/use-update-product";
import { ProductFormFields } from "@/features/products/components/product-form-fields";
import type { Product, ProductListItem } from "@/features/products/types";

type EditProductDialogProps = {
  product: ProductListItem;
};

type EditProductFormProps = {
  product: Product;
  onClose: () => void;
};

function EditProductForm({ product, onClose }: EditProductFormProps) {
  const { form, onSubmit, isSubmitting } = useUpdateProduct(product, onClose);

  return (
    <form onSubmit={onSubmit} noValidate>
      <DialogHeader>
        <DialogTitle>Modifier le produit</DialogTitle>
      </DialogHeader>

      <ProductFormFields
        form={form}
        idPrefix="edit-product"
        currentImageUrls={product.images}
      />

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Fermer
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Enregistrement…" : "Enregistrer"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function EditProductDialog({ product }: EditProductDialogProps) {
  const [open, setOpen] = React.useState(false);
  const { data, isFetching, isError } = useProduct(product.id, open);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={<Button variant="ghost" size="icon" aria-label="Modifier" />}
      >
        <Pencil className="size-4" />
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        {data && !isFetching ? (
          <EditProductForm product={data} onClose={() => setOpen(false)} />
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Modifier le produit</DialogTitle>
            </DialogHeader>
            <p className="py-8 text-center text-sm text-muted-foreground">
              {isError ? "Impossible de charger le produit." : "Chargement…"}
            </p>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Fermer
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
