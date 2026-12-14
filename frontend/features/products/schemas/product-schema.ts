import { z } from "zod";

const specSchema = z.object({
  label: z.string(),
  value: z.string(),
});

const variantSchema = z.object({
  label: z.string(),
  stock: z.number().int().min(0, "Le stock doit être positif."),
});

const baseProductFields = {
  name: z.string().min(1, "Le nom est requis.").max(255),
  sku: z.string().max(100).nullable(),
  description: z.string().min(1, "La description est requise."),
  short_description: z.string().max(500).nullable(),
  category_id: z.number().nullable(),
  purchase_price: z.number().min(0).nullable(),
  price: z.number().min(0, "Le prix de vente est requis."),
  compare_price: z.number().min(0).nullable(),
  is_active: z.boolean(),
  is_new: z.boolean(),
  specs: z.array(specSchema),
  has_variants: z.boolean(),
  variants: z.array(variantSchema),
  remove_images: z.array(z.number()).optional(),
};

function checkComparePrice(
  values: { price: number; compare_price?: number | null },
  ctx: z.RefinementCtx,
) {
  if (values.compare_price != null && values.compare_price <= values.price) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["compare_price"],
      message: "Le prix comparé doit être supérieur au prix de vente.",
    });
  }
}

function checkVariants(
  values: { has_variants: boolean; variants: { label: string }[] },
  ctx: z.RefinementCtx,
) {
  if (!values.has_variants) return;

  if (values.variants.length === 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["variants"],
      message: "Ajoutez au moins une variante.",
    });
    return;
  }

  const seen = new Set<string>();
  values.variants.forEach((variant, index) => {
    const label = variant.label.trim().toLowerCase();
    if (label === "") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["variants", index, "label"],
        message: "Le libellé est requis.",
      });
    } else if (seen.has(label)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["variants", index, "label"],
        message: "Cette variante existe déjà.",
      });
    }
    seen.add(label);
  });
}

export const productSchema = z
  .object({
    ...baseProductFields,
    image_1: z
      .instanceof(File)
      .nullable()
      .refine((file) => file !== null, { message: "L'image est requise." }),
    image_2: z.instanceof(File).nullable(),
    image_3: z.instanceof(File).nullable(),
    image_4: z.instanceof(File).nullable(),
  })
  .superRefine(checkComparePrice)
  .superRefine(checkVariants);

export const productUpdateSchema = z
  .object({
    ...baseProductFields,
    image_1: z.instanceof(File).nullable(),
    image_2: z.instanceof(File).nullable(),
    image_3: z.instanceof(File).nullable(),
    image_4: z.instanceof(File).nullable(),
  })
  .superRefine(checkComparePrice);

export type ProductFormInput = z.input<typeof productSchema>;
export type ProductFormOutput = z.output<typeof productSchema>;

export type ProductUpdateFormInput = z.input<typeof productUpdateSchema>;
export type ProductUpdateFormOutput = z.output<typeof productUpdateSchema>;
