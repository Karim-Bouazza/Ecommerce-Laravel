"use client";

import { type ChangeEvent, useState } from "react";
import {
  Controller,
  useFieldArray,
  useWatch,
  type UseFormReturn,
} from "react-hook-form";
import { ImageIcon, Plus, Trash2, Upload } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { CategorySelect } from "@/features/categories/components/category-select";
import { TagsInput } from "@/components/tags-input/tags-input";
import { cn } from "@/lib/utils";
import type { ProductFormInput } from "@/features/products/schemas/product-schema";
import { ProductImageCropperDialog } from "@/features/products/components/product-image-cropper-dialog";

type ProductFormFieldsProps<TOutput> = {
  form: UseFormReturn<ProductFormInput, unknown, TOutput>;
  idPrefix: string;
  currentImageUrls?: (string | null)[];
  withVariantStock?: boolean;
};

type ProductImageFieldName = "image_1" | "image_2" | "image_3" | "image_4";

export function ProductFormFields<TOutput>({
  form,
  idPrefix,
  currentImageUrls = [],
  withVariantStock = false,
}: ProductFormFieldsProps<TOutput>) {
  const {
    register,
    control,
    setValue,
    formState: { errors },
  } = form;

  const { fields, append, remove } = useFieldArray({ control, name: "specs" });
  const {
    fields: variantFields,
    append: appendVariant,
    remove: removeVariant,
  } = useFieldArray({ control, name: "variants" });
  const hasVariants = useWatch({ control, name: "has_variants" });
  const variantValues = useWatch({ control, name: "variants" });
  const totalVariantStock = (variantValues ?? []).reduce(
    (sum, variant) => sum + (Number(variant?.stock) || 0),
    0,
  );
  const [pendingImage, setPendingImage] = useState<{
    fieldName: ProductImageFieldName;
    src: string;
    fileName: string;
  } | null>(null);
  const [newImagePreviews, setNewImagePreviews] = useState<
    Partial<Record<ProductImageFieldName, string>>
  >({});

  const imageValues = useWatch({
    control,
    name: ["image_1", "image_2", "image_3", "image_4"],
  });
  const removedImages = useWatch({ control, name: "remove_images" }) ?? [];

  const priceValue = useWatch({ control, name: "price" });
  const comparePriceValue = useWatch({ control, name: "compare_price" });
  const discountHint =
    typeof priceValue === "number" &&
    typeof comparePriceValue === "number" &&
    comparePriceValue > priceValue
      ? Math.round((1 - priceValue / comparePriceValue) * 100)
      : null;

  const specsErrorMessage = !Array.isArray(errors.specs)
    ? errors.specs?.message
    : undefined;
  const variantsErrorMessage =
    errors.variants?.message ?? errors.variants?.root?.message;

  function handleImageChange(
    fieldName: ProductImageFieldName,
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const reader = new FileReader();
    reader.addEventListener("load", () => {
      if (typeof reader.result === "string") {
        setPendingImage({
          fieldName,
          src: reader.result,
          fileName: file.name,
        });
      }
    });
    reader.readAsDataURL(file);
  }

  function setRemovedImages(next: number[]) {
    setValue("remove_images", next, { shouldDirty: true });
  }

  function handleImageRemove(imageNumber: number) {
    const fieldName = `image_${imageNumber}` as ProductImageFieldName;
    if (imageValues[imageNumber - 1]) {
      // Discard the newly picked file first; the existing image stays.
      setValue(fieldName, null, { shouldDirty: true, shouldValidate: true });
      return;
    }
    if (!removedImages.includes(imageNumber)) {
      setRemovedImages([...removedImages, imageNumber]);
    }
  }

  function handleImageRestore(imageNumber: number) {
    setRemovedImages(removedImages.filter((n) => n !== imageNumber));
  }

  return (
    <div className="grid items-start gap-4 py-4 sm:grid-cols-2 sm:gap-x-8">
      <FieldGroup className="gap-4">
        <Field data-invalid={!!errors.name}>
          <FieldLabel htmlFor={`${idPrefix}-name`}>Nom</FieldLabel>
          <Input
            id={`${idPrefix}-name`}
            aria-invalid={!!errors.name}
            {...register("name")}
          />
          <FieldError errors={errors.name ? [errors.name] : undefined} />
        </Field>

        <Field data-invalid={!!errors.sku}>
          <FieldLabel htmlFor={`${idPrefix}-sku`}>SKU</FieldLabel>
          <Input
            id={`${idPrefix}-sku`}
            aria-invalid={!!errors.sku}
            {...register("sku", {
              setValueAs: (value) => (value === "" ? null : value),
            })}
          />
          <FieldError errors={errors.sku ? [errors.sku] : undefined} />
        </Field>

        <Field data-invalid={!!errors.short_description}>
          <FieldLabel htmlFor={`${idPrefix}-short-description`}>
            Description courte
          </FieldLabel>
          <Textarea
            id={`${idPrefix}-short-description`}
            rows={2}
            aria-invalid={!!errors.short_description}
            {...register("short_description", {
              setValueAs: (value) => (value === "" ? null : value),
            })}
          />
          <FieldError
            errors={
              errors.short_description ? [errors.short_description] : undefined
            }
          />
        </Field>

        <Field data-invalid={!!errors.description}>
          <FieldLabel htmlFor={`${idPrefix}-description`}>
            Description
          </FieldLabel>
          <Textarea
            id={`${idPrefix}-description`}
            rows={4}
            aria-invalid={!!errors.description}
            {...register("description")}
          />
          <FieldError
            errors={errors.description ? [errors.description] : undefined}
          />
        </Field>

        <Field data-invalid={!!errors.category_id}>
          <FieldLabel htmlFor={`${idPrefix}-category`}>Catégorie</FieldLabel>
          <Controller
            control={control}
            name="category_id"
            render={({ field }) => (
              <CategorySelect
                value={field.value}
                onChange={field.onChange}
                invalid={!!errors.category_id}
              />
            )}
          />
          <FieldError
            errors={errors.category_id ? [errors.category_id] : undefined}
          />
        </Field>

        {[1, 2, 3, 4].map((imageNumber, index) => {
          const fieldName = `image_${imageNumber}` as ProductImageFieldName;
          const error = errors[fieldName];
          const newPreview = imageValues[index]
            ? newImagePreviews[fieldName]
            : undefined;
          const currentUrl = currentImageUrls[index] ?? null;
          const isRemoved = removedImages.includes(imageNumber);
          const previewUrl =
            newPreview ?? (isRemoved ? null : currentUrl);
          const canRemove =
            !!newPreview || (imageNumber !== 1 && !!currentUrl && !isRemoved);

          return (
            <Field key={fieldName} data-invalid={!!error}>
              <FieldLabel htmlFor={`${idPrefix}-${fieldName}`}>
                Image {imageNumber}
                {imageNumber === 1 ? " (requise)" : " (optionnelle)"}
              </FieldLabel>
              <div className="flex items-center gap-3">
                <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-muted/40">
                  {previewUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={previewUrl}
                      alt={`Aperçu de l'image ${imageNumber}`}
                      className="size-full object-cover"
                    />
                  ) : (
                    <ImageIcon
                      className="size-6 text-muted-foreground"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <div className="flex min-w-0 flex-col gap-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <label
                      className={cn(
                        buttonVariants({ variant: "outline", size: "sm" }),
                        "cursor-pointer focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50",
                      )}
                    >
                      <Upload className="size-4" aria-hidden="true" />
                      {previewUrl ? "Remplacer" : "Ajouter"}
                      <Controller
                        control={control}
                        name={fieldName}
                        render={({ field: { onBlur, name, ref } }) => (
                          <input
                            id={`${idPrefix}-${fieldName}`}
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            name={name}
                            ref={ref}
                            onBlur={onBlur}
                            aria-invalid={!!error}
                            onChange={(event) =>
                              handleImageChange(fieldName, event)
                            }
                          />
                        )}
                      />
                    </label>
                    {canRemove && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        aria-label={`Supprimer l'image ${imageNumber}`}
                        onClick={() => handleImageRemove(imageNumber)}
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                        Supprimer
                      </Button>
                    )}
                  </div>
                  {isRemoved && !newPreview ? (
                    <p className="text-xs text-muted-foreground">
                      Sera supprimée à l&rsquo;enregistrement.{" "}
                      <button
                        type="button"
                        className="cursor-pointer font-medium text-foreground underline underline-offset-2"
                        onClick={() => handleImageRestore(imageNumber)}
                      >
                        Annuler
                      </button>
                    </p>
                  ) : newPreview ? (
                    <p className="text-xs text-muted-foreground">
                      Nouvelle image, enregistrée à la validation.
                    </p>
                  ) : null}
                </div>
              </div>
              <FieldError errors={error ? [error] : undefined} />
            </Field>
          );
        })}
        <ProductImageCropperDialog
          imageSrc={pendingImage?.src ?? null}
          fileName={pendingImage?.fileName ?? null}
          open={pendingImage !== null}
          onOpenChange={(open) => !open && setPendingImage(null)}
          onConfirm={(file) => {
            if (!pendingImage) return;
            const { fieldName } = pendingImage;
            setValue(fieldName, file, {
              shouldDirty: true,
              shouldValidate: true,
            });
            setNewImagePreviews((previews) => {
              if (previews[fieldName]) URL.revokeObjectURL(previews[fieldName]);
              return { ...previews, [fieldName]: URL.createObjectURL(file) };
            });
            setPendingImage(null);
          }}
        />
      </FieldGroup>

      <FieldGroup className="gap-4">
        <Field data-invalid={!!errors.purchase_price}>
          <FieldLabel htmlFor={`${idPrefix}-purchase-price`}>
            Prix d&rsquo;achat (DZD)
          </FieldLabel>
          <Input
            id={`${idPrefix}-purchase-price`}
            type="number"
            min={0}
            aria-invalid={!!errors.purchase_price}
            {...register("purchase_price", {
              setValueAs: (value) => (value === "" ? null : Number(value)),
            })}
          />
          <FieldError
            errors={errors.purchase_price ? [errors.purchase_price] : undefined}
          />
        </Field>

        <Field data-invalid={!!errors.price}>
          <FieldLabel htmlFor={`${idPrefix}-price`}>
            Prix de vente (DZD)
          </FieldLabel>
          <Input
            id={`${idPrefix}-price`}
            type="number"
            min={0}
            aria-invalid={!!errors.price}
            {...register("price", { valueAsNumber: true })}
          />
          <FieldError errors={errors.price ? [errors.price] : undefined} />
        </Field>

        <Field data-invalid={!!errors.compare_price}>
          <FieldLabel htmlFor={`${idPrefix}-compare-price`}>
            Prix comparé / avant réduction (DZD)
          </FieldLabel>
          <Input
            id={`${idPrefix}-compare-price`}
            type="number"
            min={0}
            aria-invalid={!!errors.compare_price}
            {...register("compare_price", {
              setValueAs: (value) => (value === "" ? null : Number(value)),
            })}
          />
          {discountHint !== null ? (
            <p className="text-xs font-medium text-emerald-600">
              -{discountHint}% par rapport au prix de vente
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              Laisser vide pour vendre sans réduction.
            </p>
          )}
          <FieldError
            errors={errors.compare_price ? [errors.compare_price] : undefined}
          />
        </Field>

        <Field>
          <FieldLabel htmlFor={`${idPrefix}-is-active`}>Actif</FieldLabel>
          <Controller
            control={control}
            name="is_active"
            render={({ field }) => (
              <div>
                <Switch
                  id={`${idPrefix}-is-active`}
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </div>
            )}
          />
        </Field>

        <Field>
          <FieldLabel htmlFor={`${idPrefix}-is-new`}>Nouveau</FieldLabel>
          <Controller
            control={control}
            name="is_new"
            render={({ field }) => (
              <div>
                <Switch
                  id={`${idPrefix}-is-new`}
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </div>
            )}
          />
        </Field>

        <Field data-invalid={!!errors.specs}>
          <div className="flex items-center justify-between">
            <FieldLabel>Caractéristiques</FieldLabel>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => append({ label: "", value: "" })}
            >
              <Plus className="size-4" />
              Ajouter
            </Button>
          </div>
          <div className="flex flex-col gap-2">
            {fields.map((fieldItem, index) => (
              <div key={fieldItem.id} className="flex items-center gap-2">
                <Input
                  placeholder="Libellé"
                  aria-label="Libellé de la caractéristique"
                  {...register(`specs.${index}.label` as const)}
                />
                <Input
                  placeholder="Valeur"
                  aria-label="Valeur de la caractéristique"
                  {...register(`specs.${index}.value` as const)}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Supprimer la caractéristique"
                  className="shrink-0 text-destructive hover:text-destructive"
                  onClick={() => remove(index)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            ))}
          </div>
          {specsErrorMessage && (
            <FieldError errors={[{ message: specsErrorMessage }]} />
          )}
        </Field>

        {withVariantStock ? (
          <Field data-invalid={!!errors.variants}>
            <div className="flex items-center justify-between">
              <FieldLabel htmlFor={`${idPrefix}-has-variants`}>
                Ce produit a des variantes
              </FieldLabel>
              <Controller
                control={control}
                name="has_variants"
                render={({ field }) => (
                  <Switch
                    id={`${idPrefix}-has-variants`}
                    checked={field.value}
                    onCheckedChange={(checked) => {
                      field.onChange(checked);
                      if (checked && variantFields.length === 0) {
                        appendVariant({ label: "", stock: 0 });
                      }
                    }}
                  />
                )}
              />
            </div>

            {hasVariants && (
              <>
                <p className="text-xs text-muted-foreground">
                  Saisissez chaque variante (ex: Rouge / 42) avec son stock
                  initial. Le stock total du produit est la somme des variantes.
                </p>
                <div className="flex flex-col gap-2">
                  {variantFields.map((fieldItem, index) => {
                    const labelError = errors.variants?.[index]?.label;
                    const stockError = errors.variants?.[index]?.stock;

                    return (
                      <div key={fieldItem.id} className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <Input
                            placeholder="Ex: Rouge / 42"
                            aria-label="Libellé de la variante"
                            aria-invalid={!!labelError}
                            {...register(`variants.${index}.label` as const)}
                          />
                          <Input
                            type="number"
                            min={0}
                            placeholder="Stock"
                            aria-label="Stock initial de la variante"
                            aria-invalid={!!stockError}
                            className="w-28 shrink-0"
                            {...register(`variants.${index}.stock` as const, {
                              setValueAs: (value) =>
                                value === "" ? 0 : Number(value),
                            })}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label="Supprimer la variante"
                            className="shrink-0 text-destructive hover:text-destructive"
                            disabled={variantFields.length === 1}
                            onClick={() => removeVariant(index)}
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                        <FieldError
                          errors={
                            labelError
                              ? [labelError]
                              : stockError
                                ? [stockError]
                                : undefined
                          }
                        />
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center justify-between">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => appendVariant({ label: "", stock: 0 })}
                  >
                    <Plus className="size-4" />
                    Ajouter une variante
                  </Button>
                  <p className="text-xs text-muted-foreground">
                    Stock total : {totalVariantStock}
                  </p>
                </div>
              </>
            )}
            {variantsErrorMessage && (
              <FieldError errors={[{ message: variantsErrorMessage }]} />
            )}
          </Field>
        ) : (
          <Field data-invalid={!!errors.variants}>
            <FieldLabel>Variantes</FieldLabel>
            <p className="text-xs text-muted-foreground">
              Le client pourra choisir une de ces options lors de la commande.
              Tapez un libellé (ex: Rouge / 42) puis appuyez sur Entrée pour
              l&rsquo;ajouter.
            </p>
            <Controller
              control={control}
              name="variants"
              render={({ field }) => (
                <TagsInput
                  value={field.value.map((variant) => variant.label)}
                  onChange={(labels) =>
                    field.onChange(
                      labels.map((label) => ({ label, stock: 0 })),
                    )
                  }
                  placeholder="Ex: Rouge / 42"
                />
              )}
            />
            {variantsErrorMessage && (
              <FieldError errors={[{ message: variantsErrorMessage }]} />
            )}
          </Field>
        )}
      </FieldGroup>
    </div>
  );
}
