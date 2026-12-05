"use client";

import * as React from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  getProductsApi,
  getThemesApi,
  type PaginationMeta,
  type Product,
  type ProductItemKind,
  type ProductsQueryParams,
  type ProductSortField,
  type SortOrder,
  type ThemeOption,
} from "../api/products.api";
import { normalizeApiError, type ApiError } from "@/shared/lib/api-error";

const DECIMAL_PATTERN = /^(0|[1-9]\d{0,9})(\.\d{1,2})?$/;

export interface UseProductsFilters {
  q: string;
  category: string;
  kind: ProductItemKind;
  date: string;
  minPrice: string;
  maxPrice: string;
  themes: string[];
  color: string;
  sort: ProductSortField;
  order: SortOrder;
  page: number;
  limit: number;
}

const DEFAULT_FILTERS: UseProductsFilters = {
  q: "",
  category: "الكل",
  kind: "ALL",
  date: "",
  minPrice: "",
  maxPrice: "",
  themes: [],
  color: "",
  sort: "createdAt",
  order: "desc",
  page: 1,
  limit: 5,
};

export function useProducts(initialFilters?: Partial<UseProductsFilters>) {
  const [filters, setFilters] = React.useState<UseProductsFilters>(() => ({
    ...DEFAULT_FILTERS,
    ...initialFilters,
  }));

  const [debouncedQuery, setDebouncedQuery] = React.useState(filters.q);

  React.useEffect(() => {
    const trimmedQuery = filters.q.trim();

    if (!trimmedQuery) {
      const timeoutId = window.setTimeout(() => {
        setDebouncedQuery("");
      }, 0);

      return () => window.clearTimeout(timeoutId);
    }

    const timeoutId = window.setTimeout(() => {
      setDebouncedQuery(trimmedQuery);
    }, 300);

    return () => window.clearTimeout(timeoutId);
  }, [filters.q]);

  const effectiveQuery = debouncedQuery;

  const apiParams = React.useMemo<ProductsQueryParams>(() => {
    const normalizedCategory =
      !filters.category || filters.category === "الكل"
        ? undefined
        : filters.category;
    const normalizedMinPrice = filters.minPrice.trim();
    const normalizedMaxPrice = filters.maxPrice.trim();
    const validMinPrice = DECIMAL_PATTERN.test(normalizedMinPrice);
    const validMaxPrice = DECIMAL_PATTERN.test(normalizedMaxPrice);
    const invalidRange =
      validMinPrice &&
      validMaxPrice &&
      Number(normalizedMinPrice) > Number(normalizedMaxPrice);

    return {
      ...(effectiveQuery ? { q: effectiveQuery } : {}),
      ...(normalizedCategory ? { category: normalizedCategory } : {}),
      ...(filters.kind !== "ALL" ? { productType: filters.kind } : {}),
      ...(filters.themes.length > 0
        ? { themes: filters.themes.join(",") }
        : {}),
      ...(!invalidRange && validMinPrice
        ? { minPrice: normalizedMinPrice }
        : {}),
      ...(!invalidRange && validMaxPrice
        ? { maxPrice: normalizedMaxPrice }
        : {}),
      page: filters.page,
      limit: filters.limit,
      sort: filters.sort,
      order: filters.order,
    };
  }, [
    effectiveQuery,
    filters.category,
    filters.kind,
    filters.themes,
    filters.minPrice,
    filters.maxPrice,
    filters.page,
    filters.limit,
    filters.sort,
    filters.order,
  ]);

  const query = useQuery({
    queryKey: ["products", apiParams],
    queryFn: ({ signal }) => getProductsApi(apiParams, signal),
    placeholderData: keepPreviousData,
    retry: 1,
    staleTime: 30_000,
    gcTime: 5 * 60_000,
  });

  const themesQuery = useQuery<ThemeOption[]>({
    queryKey: ["themes"],
    queryFn: ({ signal }) => getThemesApi(signal),
    retry: 1,
    staleTime: 10 * 60_000,
    gcTime: 30 * 60_000,
  });

  const products: Product[] = query.data?.data ?? [];
  const meta: PaginationMeta =
    query.data?.meta ?? {
      page: filters.page,
      limit: filters.limit,
      total: 0,
      totalPages: 1,
    };
  const error: ApiError | null = query.error
    ? normalizeApiError(query.error)
    : null;

  const minPrice = filters.minPrice.trim();
  const maxPrice = filters.maxPrice.trim();
  const priceRangeError =
    DECIMAL_PATTERN.test(minPrice) &&
    DECIMAL_PATTERN.test(maxPrice) &&
    Number(minPrice) > Number(maxPrice);

  const updateFilter = React.useCallback(
    <K extends keyof UseProductsFilters>(
      key: K,
      value: UseProductsFilters[K]
    ) => {
      setFilters((prev) => ({
        ...prev,
        [key]: value,
        page: key === "page" ? (value as number) : 1,
      }));
    },
    []
  );

  const resetFilters = React.useCallback(() => {
    setFilters((prev) => ({
      ...DEFAULT_FILTERS,
      themes: [],
      limit: prev.limit,
    }));
  }, []);

  const refetch = () => {
    void query.refetch();
  };

  return {
    products,
    meta,
    filters,
    themes: themesQuery.data ?? [],
    isThemesLoading: themesQuery.isLoading,
    themesError: themesQuery.error
      ? normalizeApiError(themesQuery.error)
      : null,
    refetchThemes: () => void themesQuery.refetch(),
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error,
    updateFilter,
    resetFilters,
    refetch,
    priceRangeError,
  };
}