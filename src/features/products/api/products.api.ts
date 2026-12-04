import { apiClient } from "@/shared/lib/api-client";
import type {
  ProductsListResponse,
  ProductsQueryParams,
} from "../types/products.types";

export type {
  PaginationMeta,
  Product,
  ProductItemKind,
  ProductSortField,
  ProductsListResponse,
  ProductsQueryParams,
  SortOrder,
} from "../types/products.types";

export async function getProductsApi(
  params: ProductsQueryParams = {},
  signal?: AbortSignal
): Promise<ProductsListResponse> {
  const queryParams: Record<string, string | number> = {};

  const q = params.q?.trim();
  const category = params.category?.trim();
  const minPrice = params.minPrice?.trim();
  const maxPrice = params.maxPrice?.trim();

  if (q) queryParams.q = q;
  if (category && category !== "الكل") queryParams.category = category;
  if (minPrice) queryParams.minPrice = minPrice;
  if (maxPrice) queryParams.maxPrice = maxPrice;

  queryParams.page = params.page ?? 1;
  queryParams.limit = params.limit ?? 20;
  queryParams.sort = params.sort ?? "createdAt";
  queryParams.order = params.order ?? "desc";

  const { data } = await apiClient.get<ProductsListResponse>("/products", {
    params: queryParams,
    signal,
  });

  return data;
}
