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
  limit: 12,
};

// صورة موحدة لجميع منتجات الموك داتا مطابقة لثيم كشكش
const UNIFIED_MOCK_IMAGE =
"/icons/Rectangle 22 1.svg"
const MOCK_PRODUCTS: Product[] = Array.from({ length: 12 }, (_, i) => {
  const index = i + 1;
  const isPackage = index <= 4 || index % 3 === 1;
  const priceNumber = 200;

  return {
    id: index,
    name: "اسم الزينة هنا",
    description: "تنسيق ديكور متكامل للمناسبات والاحتفالات بتفاصيل أنيقة.",
    category:
      index % 3 === 0
        ? "خطوبة"
        : index % 2 === 0
          ? "مولود جديد"
          : "أعياد الميلاد",
    price: priceNumber.toFixed(2),
    stock: 10 + index,
    imageUrl: UNIFIED_MOCK_IMAGE,
    isActive: true,
    createdAt: `2026-11-${String((index % 28) + 1).padStart(2, "0")}T10:00:00Z`,
    updatedAt: `2026-11-${String((index % 28) + 1).padStart(2, "0")}T10:00:00Z`,
    kind: isPackage ? "package" : "single",
    rating: 4.7,
    maxGuests: 40,
    theme:
      index % 4 === 1
        ? "فضاء"
        : index % 4 === 2
          ? "أميرات"
          : index % 4 === 3
            ? "حكايات"
            : "حديقة",
    colors: ["#c8a2a6", "#f9dbad", "#fcb43e", "#803e5a", "#5f123a", "#391024"],
  };
});

function applyLocalFiltersAndSort(
  items: Product[],
  filters: UseProductsFilters
): { slice: Product[]; total: number; totalPages: number } {
  const minVal =
    filters.minPrice.trim() !== "" ? Number(filters.minPrice) : undefined;
  const maxVal =
    filters.maxPrice.trim() !== "" ? Number(filters.maxPrice) : undefined;

  const filtered = items.filter((item) => {
    if (filters.q.trim()) {
      const qLower = filters.q.trim().toLowerCase();
      const matchName = item.name.toLowerCase().includes(qLower);
      const matchCat = item.category.toLowerCase().includes(qLower);
      if (!matchName && !matchCat) return false;
    }

    if (filters.category && filters.category !== "الكل") {
      if (item.category !== filters.category) return false;
    }

    if (filters.kind !== "all" && item.kind && item.kind !== filters.kind) {
      return false;
    }

    if (filters.theme && item.theme && item.theme !== filters.theme) {
      return false;
    }

    if (filters.color && item.colors && item.colors.length > 0) {
      if (!item.colors.includes(filters.color)) return false;
    }

    const numericPrice = Number(item.price);
    if (
      minVal !== undefined &&
      !Number.isNaN(minVal) &&
      !Number.isNaN(numericPrice) &&
      numericPrice < minVal
    ) {
      return false;
    }
    if (
      maxVal !== undefined &&
      !Number.isNaN(maxVal) &&
      !Number.isNaN(numericPrice) &&
      numericPrice > maxVal
    ) {
      return false;
    }

    if (
      filters.date &&
      item.availableDates &&
      item.availableDates.length > 0 &&
      !item.availableDates.includes(filters.date)
    ) {
      return false;
    }

    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    const dir = filters.order === "asc" ? 1 : -1;
    if (filters.sort === "price") {
      return (Number(a.price) - Number(b.price)) * dir;
    }
    if (filters.sort === "name") {
      return a.name.localeCompare(b.name, "ar") * dir;
    }
    return (
      (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) * dir
    );
  });

  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / filters.limit));
  const safePage = Math.min(Math.max(1, filters.page), totalPages);
  const start = (safePage - 1) * filters.limit;

  return {
    slice: sorted.slice(start, start + filters.limit),
    total,
    totalPages,
  };
}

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

      const parsedMin =
        filters.minPrice.trim() !== "" ? Number(filters.minPrice) : undefined;
      const parsedMax =
        filters.maxPrice.trim() !== "" ? Number(filters.maxPrice) : undefined;

      const apiParams: ProductsQueryParams = {
        q: filters.q,
        category: filters.category,
        minPrice:
          parsedMin !== undefined && !Number.isNaN(parsedMin)
            ? parsedMin
            : undefined,
        maxPrice:
          parsedMax !== undefined && !Number.isNaN(parsedMax)
            ? parsedMax
            : undefined,
        page: filters.page,
        limit: filters.limit,
        sort: filters.sort,
        order: filters.order,
      };

      try {
        const res = await getProductsApi(apiParams, controller.signal);
        if (!active) return;

        const { slice, total, totalPages } = applyLocalFiltersAndSort(
          res.data ?? [],
          filters
        );
        setProducts(slice);
        setMeta(
          res.meta ?? {
            page: filters.page,
            limit: filters.limit,
            total,
            totalPages,
          }
        );
      } catch (err) {
        if (!active || controller.signal.aborted) return;

        const fallback = applyLocalFiltersAndSort(MOCK_PRODUCTS, filters);
        setProducts(fallback.slice);
        setMeta({
          page: filters.page,
          limit: filters.limit,
          total: fallback.total,
          totalPages: fallback.totalPages,
        });
        setError(null);
        void normalizeApiError(err);
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    load();

    return () => {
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