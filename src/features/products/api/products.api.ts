import { apiClient } from "@/shared/lib/api-client";

export type ProductItemKind = "all" | "package" | "single";
export type ProductSortField = "createdAt" | "price" | "name";
export type SortOrder = "asc" | "desc";

export interface Product {
  id: number;
  name: string;
  description: string;
  category: string;
  price: string; // رقم عشري كنص من الباك مثل "125.00"
  stock: number;
  imageUrl: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  // حقول واجهة اختيارية لتفاصيل العرض في الكتالوج عند توفرها
  kind?: "package" | "single";
  rating?: number;
  maxGuests?: number;
  theme?: string;
  colors?: string[];
  availableDates?: string[];
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ProductsListResponse {
  data: Product[];
  meta: PaginationMeta;
}

export interface ProductsQueryParams {
  q?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
  sort?: ProductSortField;
  order?: SortOrder;
  // فلاتر واجهة الكتالوج الإضافية
  kind?: ProductItemKind;
  date?: string;
  theme?: string;
  color?: string;
}

export async function getProductsApi(
  params: ProductsQueryParams = {},
  signal?: AbortSignal
): Promise<ProductsListResponse> {
  const queryParams: Record<string, string | number> = {};

  if (params.q?.trim()) queryParams.q = params.q.trim();
  if (params.category && params.category !== "الكل") {
    queryParams.category = params.category;
  }
  if (typeof params.minPrice === "number" && !Number.isNaN(params.minPrice)) {
    queryParams.minPrice = params.minPrice;
  }
  if (typeof params.maxPrice === "number" && !Number.isNaN(params.maxPrice)) {
    queryParams.maxPrice = params.maxPrice;
  }
  if (params.page) queryParams.page = params.page;
  if (params.limit) queryParams.limit = params.limit;
  if (params.sort) queryParams.sort = params.sort;
  if (params.order) queryParams.order = params.order;

  const { data } = await apiClient.get<ProductsListResponse>("/products", {
    params: queryParams,
    signal,
  });

  return data;
}