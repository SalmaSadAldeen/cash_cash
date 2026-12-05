"use client";

import * as React from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  getProductsApi,
  type PaginationMeta,
  type Product,
  type ProductItemKind,
  type ProductsQueryParams,
  type ProductSortField,
  type SortOrder,
} from "../api/products.api";
import { normalizeApiError, type ApiError } from "@/shared/lib/api-error";

export interface UseProductsFilters {
  q: string;
  category: string;
  kind: ProductItemKind;
  date: string;
  minPrice: string;
  maxPrice: string;
  theme: string;
  color: string;
  sort: ProductSortField;
  order: SortOrder;
  page: number;
  limit: number;
}

const DEFAULT_FILTERS: UseProductsFilters = {
  q: "",
  category: "الكل",
  kind: "all",
  date: "",
  minPrice: "",
  maxPrice: "",
  theme: "",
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

    return {
      ...(effectiveQuery ? { q: effectiveQuery } : {}),
      ...(normalizedCategory ? { category: normalizedCategory } : {}),
      ...(filters.minPrice ? { minPrice: filters.minPrice } : {}),
      ...(filters.maxPrice ? { maxPrice: filters.maxPrice } : {}),
      page: filters.page,
      limit: filters.limit,
      sort: filters.sort,
      order: filters.order,
    };
  }, [
    effectiveQuery,
    filters.category,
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
    staleTime: 30_000,
    gcTime: 5 * 60_000,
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
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error,
    updateFilter,
    resetFilters,
    refetch,
  };
}