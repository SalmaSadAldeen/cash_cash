import { apiClient } from "@/shared/lib/api-client";
import type { Product, ProductsListResponse, ProductsQueryParams } from "../types/products.types";
export type { PaginationMeta, Product, ProductItemKind, ProductSortField, ProductsListResponse, ProductsQueryParams, SortOrder } from "../types/products.types";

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
