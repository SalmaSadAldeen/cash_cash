import { apiClient } from "@/shared/lib/api-client";
import type {
  ProductsListResponse,
  ProductsQueryParams,
  ThemesResponse,
} from "../types/products.types";

export type {
  PaginationMeta,
  Product,
  ProductItemKind,
  ProductSortField,
  ProductsListResponse,
  ProductsQueryParams,
  SortOrder,
  ThemeOption,
  ThemesResponse,
} from "../types/products.types";

const DECIMAL_PATTERN = /^(0|[1-9]\d{0,9})(\.\d{1,2})?$/;

export async function getThemesApi(
  signal?: AbortSignal
): Promise<ThemesResponse["data"]> {
  const { data } = await apiClient.get<ThemesResponse>("/themes", { signal });
  const themes = Array.isArray(data?.data) ? data.data : [];
  return [...themes].sort(
    (a, b) =>
      (a.sortOrder ?? Number.MAX_SAFE_INTEGER) -
      (b.sortOrder ?? Number.MAX_SAFE_INTEGER)
  );
}

export async function getProductsApi(
  params: ProductsQueryParams = {},
  signal?: AbortSignal
): Promise<ProductsListResponse> {
  const queryParams: Record<string, string | number> = {};

  const q = params.q?.trim();
  const category = params.category?.trim();
  const minPrice = params.minPrice?.trim();
  const maxPrice = params.maxPrice?.trim();
  const themes = params.themes?.trim();

  if (q) queryParams.q = q;
  if (category && category !== "الكل") queryParams.category = category;
  if (params.productType && params.productType !== "ALL") {
    queryParams.productType = params.productType;
  }
  if (themes) queryParams.themes = themes;

  const validMinPrice = Boolean(minPrice && DECIMAL_PATTERN.test(minPrice));
  const validMaxPrice = Boolean(maxPrice && DECIMAL_PATTERN.test(maxPrice));
  const rangeIsValid =
    !validMinPrice ||
    !validMaxPrice ||
    Number(minPrice) <= Number(maxPrice);

  if (validMinPrice && rangeIsValid) queryParams.minPrice = minPrice as string;
  if (validMaxPrice && rangeIsValid) queryParams.maxPrice = maxPrice as string;

  queryParams.page = params.page ?? 1;
  queryParams.limit = params.limit ?? 4;
  queryParams.sort = params.sort ?? "createdAt";
  queryParams.order = params.order ?? "desc";

  const { data } = await apiClient.get<ProductsListResponse>("/products", {
    params: queryParams,
    signal,
  });

  return data;
}
