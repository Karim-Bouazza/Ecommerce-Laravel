import { api, toApiError } from "@/lib/api";
import type {
  PaginatedResponse,
  Product,
  ProductListItem,
} from "@/features/products/types";

export type GetProductsParams = {
  page?: number;
  per_page?: number;
  search?: string;
};

export async function getProducts(
  params: GetProductsParams,
): Promise<PaginatedResponse<ProductListItem>> {
  try {
    const { data } = await api.get<PaginatedResponse<ProductListItem>>(
      "/api/v1/products",
      { params },
    );
    return data;
  } catch (error) {
    throw toApiError(error);
  }
}

export async function getProduct(id: number): Promise<Product> {
  try {
    const { data } = await api.get<Product>(`/api/v1/products/${id}`);
    return data;
  } catch (error) {
    throw toApiError(error);
  }
}

type ProductSpecPayload = {
  label: string;
  value: string;
};

type ProductVariantPayload = {
  label: string;
  stock: number;
};

type BaseProductPayload = {
  name: string;
  sku: string | null;
  description: string;
  short_description: string | null;
  category_id: number | null;
  purchase_price: number | null;
  price: number;
  compare_price: number | null;
  is_active: boolean;
  is_new: boolean;
  specs: ProductSpecPayload[];
  has_variants: boolean;
  variants: ProductVariantPayload[];
  remove_images?: number[];
};

type ProductImagesPayload = {
  image_1: File | null;
  image_2: File | null;
  image_3: File | null;
  image_4: File | null;
};

export type ProductPayload = BaseProductPayload &
  ProductImagesPayload & { image_1: File };
export type ProductUpdatePayload = BaseProductPayload & ProductImagesPayload;

function toProductFormData(
  payload: BaseProductPayload & ProductImagesPayload,
): FormData {
  const formData = new FormData();
  formData.append("name", payload.name);
  if (payload.sku) {
    formData.append("sku", payload.sku);
  }
  formData.append("description", payload.description);
  if (payload.short_description) {
    formData.append("short_description", payload.short_description);
  }
  if (payload.category_id != null) {
    formData.append("category_id", String(payload.category_id));
  }
  if (payload.purchase_price != null) {
    formData.append("purchase_price", String(payload.purchase_price));
  }
  formData.append("price", String(payload.price));
  if (payload.compare_price != null) {
    formData.append("compare_price", String(payload.compare_price));
  }
  formData.append("is_active", payload.is_active ? "1" : "0");
  formData.append("is_new", payload.is_new ? "1" : "0");
  ([1, 2, 3, 4] as const).forEach((index) => {
    const image = payload[`image_${index}`];
    if (image) formData.append(`image_${index}`, image);
  });
  payload.remove_images?.forEach((imageNumber) => {
    formData.append("remove_images[]", String(imageNumber));
  });
  payload.specs
    .filter((spec) => spec.label.trim() !== "" && spec.value.trim() !== "")
    .forEach((spec, index) => {
      formData.append(`specs[${index}][label]`, spec.label.trim());
      formData.append(`specs[${index}][value]`, spec.value.trim());
    });
  return formData;
}

export async function createProduct(payload: ProductPayload): Promise<Product> {
  try {
    const formData = toProductFormData(payload);
    if (payload.has_variants) {
      payload.variants
        .filter((variant) => variant.label.trim() !== "")
        .forEach((variant, index) => {
          formData.append(`variants[${index}][label]`, variant.label.trim());
          formData.append(`variants[${index}][stock]`, String(variant.stock));
        });
    }
    const { data } = await api.post<Product>("/api/v1/products", formData);
    return data;
  } catch (error) {
    throw toApiError(error);
  }
}

export async function updateProduct(
  id: number,
  payload: ProductUpdatePayload,
): Promise<Product> {
  try {
    const formData = toProductFormData(payload);
    payload.variants
      .map((variant) => variant.label.trim())
      .filter((label) => label !== "")
      .forEach((label) => {
        formData.append("variants[]", label);
      });
    formData.append("_method", "PUT");
    const { data } = await api.post<Product>(
      `/api/v1/products/${id}`,
      formData,
    );
    return data;
  } catch (error) {
    throw toApiError(error);
  }
}

export async function deleteProduct(id: number): Promise<void> {
  try {
    await api.delete(`/api/v1/products/${id}`);
  } catch (error) {
    throw toApiError(error);
  }
}
