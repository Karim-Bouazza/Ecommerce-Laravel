export type ProductSpec = {
  id: number;
  label: string;
  value: string;
};

export type ProductVariant = {
  id: number;
  label: string;
};

export type Product = {
  id: number;
  sku: string | null;
  name: string;
  description: string;
  short_description: string | null;
  category_id: number | null;
  category: string | null;
  specs: ProductSpec[];
  variants: ProductVariant[];
  purchase_price: number | null;
  price: number;
  compare_price: number | null;
  total_stock: number;
  is_active: boolean;
  is_new: boolean;
  image: string | null;
  images: (string | null)[];
};

export type ProductListItem = Pick<
  Product,
  | "id"
  | "image"
  | "category"
  | "name"
  | "sku"
  | "purchase_price"
  | "price"
  | "is_active"
> & { has_variants: boolean };

export type PaginatedResponse<T> = {
  data: T[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
};
