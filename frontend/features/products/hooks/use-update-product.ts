"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { updateProduct } from "@/features/products/api/product-api";
import {
  productUpdateSchema,
  type ProductUpdateFormInput,
  type ProductUpdateFormOutput,
} from "@/features/products/schemas/product-schema";
import type { Product } from "@/features/products/types";
import { getErrorMessage } from "@/lib/api";

export function useUpdateProduct(product: Product, onSuccess?: () => void) {
  const queryClient = useQueryClient();

  const form = useForm<
    ProductUpdateFormInput,
    unknown,
    ProductUpdateFormOutput
  >({
    resolver: zodResolver(productUpdateSchema),
    defaultValues: {
      name: product.name,
      sku: product.sku,
      description: product.description,
      short_description: product.short_description,
      category_id: product.category_id,
      purchase_price: product.purchase_price,
      price: product.price,
      compare_price: product.compare_price,
      is_active: product.is_active,
      is_new: product.is_new,
      specs: product.specs.map((spec) => ({
        label: spec.label,
        value: spec.value,
      })),
      has_variants: (product.variants ?? []).length > 0,
      variants: (product.variants ?? []).map((variant) => ({
        label: variant.label,
        stock: 0,
      })),
      image_1: null,
      image_2: null,
      image_3: null,
      image_4: null,
      remove_images: [],
    },
  });

  const mutation = useMutation({
    mutationFn: (values: ProductUpdateFormOutput) =>
      updateProduct(product.id, values),
    onSuccess: () => {
      toast.success("Produit modifié.");
      queryClient.invalidateQueries({ queryKey: ["products"] });
      onSuccess?.();
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });

  const onSubmit = form.handleSubmit((values) => {
    mutation.mutate(values);
  });

  return {
    form,
    onSubmit,
    isSubmitting: mutation.isPending,
  };
}
