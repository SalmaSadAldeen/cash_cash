"use client";

import * as React from "react";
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
  const [filters, setFilters] = React.useState<UseProductsFilters>({
    ...DEFAULT_FILTERS,
    ...initialFilters,
  });

  const [products, setProducts] = React.useState<Product[]>([]);
  const [meta, setMeta] = React.useState<PaginationMeta>({
    page: 1,
    limit: filters.limit,
    total: 0,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  const [error, setError] = React.useState<ApiError | null>(null);
  const [tick, setTick] = React.useState<number>(0);

  React.useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function load() {
      setIsLoading(true);
      setError(null);

      const normalizedCategory =
        !filters.category || filters.category === "الكل"
          ? undefined
          : filters.category;

      const apiParams: ProductsQueryParams = {
        ...(filters.q.trim() ? { q: filters.q.trim() } : {}),
        ...(normalizedCategory ? { category: normalizedCategory } : {}),
        ...(filters.minPrice ? { minPrice: filters.minPrice } : {}),
        ...(filters.maxPrice ? { maxPrice: filters.maxPrice } : {}),
        page: filters.page,
        limit: filters.limit,
        sort: filters.sort,
        order: filters.order,
      };

      try {
        const res = await getProductsApi(apiParams, controller.signal);
        if (!active) return;

        setProducts(res.data ?? []);
        setMeta(
          res.meta ?? {
            page: filters.page,
            limit: filters.limit,
            total: 0,
            totalPages: 1,
          }
        );
      } catch (err) {
        if (!active || controller.signal.aborted) return;

        setError(normalizeApiError(err));
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    const timeoutId = window.setTimeout(load, filters.q.trim() ? 300 : 0);

    return () => {
      window.clearTimeout(timeoutId);
      active = false;
      controller.abort();
    };
  }, [filters, tick]);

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

  const refetch = React.useCallback(() => {
    setTick((prev) => prev + 1);
  }, []);

  return {
    products,
    meta,
    filters,
    isLoading,
    error,
    updateFilter,
    resetFilters,
    refetch,
  };
}