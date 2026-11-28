"use client";

import * as React from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useProducts } from "../hooks/use-products";
import type { ProductSortField, SortOrder } from "../api/products.api";
import { ProductCard } from "./product-card";
import { ProductsFiltersSidebar } from "./products-filters-sidebar";

const CATEGORY_TABS = [
  "الكل",
  "أعياد الميلاد",
  "خطوبة",
  "مولود جديد",
  "تخرج",
  "معارض وفعاليات",
  "مناسبات أخرى",
];

interface SortOption {
  label: string;
  sort: ProductSortField;
  order: SortOrder;
}

const SORT_OPTIONS: SortOption[] = [
  { label: "الأحدث", sort: "createdAt", order: "desc" },
  { label: "السعر: من الأقل للأعلى", sort: "price", order: "asc" },
  { label: "السعر: من الأعلى للأقل", sort: "price", order: "desc" },
  { label: "الاسم: أ - ي", sort: "name", order: "asc" },
];

export function ProductsCatalog() {
  const {
    products,
    meta,
    filters,
    isLoading,
    error,
    updateFilter,
    resetFilters,
    refetch,
  } = useProducts({ limit: 12 });

  const [mobileFiltersOpen, setMobileFiltersOpen] = React.useState(false);
  const [sortMenuOpen, setSortMenuOpen] = React.useState(false);

  const activeSortLabel =
    SORT_OPTIONS.find(
      (opt) => opt.sort === filters.sort && opt.order === filters.order
    )?.label ?? "ترتيب حسب";

  const handleSelectSort = (opt: SortOption) => {
    updateFilter("sort", opt.sort);
    updateFilter("order", opt.order);
    setSortMenuOpen(false);
  };

  return (
    <section
      dir="rtl"
      className="mx-auto w-full max-w-[1440px] px-4 py-6 font-sans sm:px-8 lg:px-16"
    >
      {/* شريط التصنيفات العلوية */}
      <div className="mb-6 flex items-center gap-2.5 overflow-x-auto pb-2">
        {CATEGORY_TABS.map((category) => {
          const isActive = filters.category === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => updateFilter("category", category)}
              className={`shrink-0 rounded-full border px-4 py-2 text-xs font-medium transition-colors duration-150 ${
                isActive
                  ? "border-berry bg-berry text-background"
                  : "border-gray-light-2 bg-background text-gray-dark-2 hover:border-berry hover:text-berry"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* شريط الترتيب وزر فلاتر الموبايل */}
      <div className="mb-5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setMobileFiltersOpen(true)}
          className="inline-flex items-center gap-2 rounded-full border border-gray-light-2 bg-background px-4 py-2 text-xs font-medium text-gray-dark-2 hover:border-berry lg:hidden"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-berry" />
          <span>فلترة النتائج</span>
        </button>

        <div className="hidden text-xs text-gray lg:block">
          {!isLoading && !error && (
            <span>
              عرض <strong className="font-medium text-gray-dark-2">{products.length}</strong>{" "}
              من أصل <strong className="font-medium text-gray-dark-2">{meta.total}</strong> منتج
            </span>
          )}
        </div>

        {/* قائمة ترتيب حسب */}
        <div className="relative mr-auto lg:mr-0">
          <button
            type="button"
            onClick={() => setSortMenuOpen((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-[20px] border border-gray-light-2 bg-background px-4 py-2 text-xs font-medium text-gray-dark-2 hover:border-berry"
          >
            <span>{activeSortLabel}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-gray transition-transform ${
                sortMenuOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {sortMenuOpen && (
            <div className="absolute left-0 z-20 mt-1.5 w-52 rounded-[20px] border border-gray-light-2 bg-background py-1.5 shadow-md">
              {SORT_OPTIONS.map((opt) => {
                const selected =
                  opt.sort === filters.sort && opt.order === filters.order;
                return (
                  <button
                    key={`${opt.sort}-${opt.order}`}
                    type="button"
                    onClick={() => handleSelectSort(opt)}
                    className={`flex w-full items-center justify-between px-4 py-2 text-right text-xs transition-colors ${
                      selected
                        ? "bg-surface-tint font-medium text-berry"
                        : "text-gray-dark-2 hover:bg-surface-tint/60"
                    }`}
                  >
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* المحتوى الرئيسي: سايدبار الفلاتر + شبكة المنتجات */}
      <div className="flex items-start gap-6">
        <ProductsFiltersSidebar
          filters={filters}
          onFilterChange={updateFilter}
          onReset={resetFilters}
          className="hidden lg:block"
        />

        <div className="min-w-0 flex-1">
          {isLoading && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={`skeleton-${idx}`}
                  className="flex flex-col gap-3 rounded-[24px] border border-[#D8D8D8] bg-background p-3"
                >
                  <div className="aspect-[4/3] w-full animate-pulse rounded-[18px] bg-surface-tint" />
                  <div className="h-4 w-2/3 animate-pulse rounded-full bg-surface-tint" />
                  <div className="h-3 w-1/2 animate-pulse rounded-full bg-surface-tint" />
                  <div className="h-4 w-1/3 animate-pulse rounded-full bg-surface-tint" />
                </div>
              ))}
            </div>
          )}

          {!isLoading && error && (
            <div className="flex flex-col items-center justify-center rounded-[24px] border border-danger/30 bg-surface-tint px-6 py-12 text-center">
              <p className="mb-3 text-sm font-medium text-danger">
                {error.userMessage}
              </p>
              <button
                type="button"
                onClick={refetch}
                className="rounded-full bg-berry px-5 py-2 text-xs font-medium text-background hover:opacity-95"
              >
                إعادة المحاولة
              </button>
            </div>
          )}

          {!isLoading && !error && products.length === 0 && (
            <div className="flex flex-col items-center justify-center rounded-[24px] border border-gray-light-2 bg-background px-6 py-14 text-center">
              <p className="mb-1 text-sm font-medium text-gray-dark-2">
                لا توجد منتجات مطابقة للفلاتر الحالية.
              </p>
              <p className="mb-4 text-xs text-gray">
                جرّب تغيير التصنيف أو السعر أو إعادة ضبط الفلاتر.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-full bg-berry px-5 py-2 text-xs font-medium text-background hover:opacity-95"
              >
                إعادة ضبط الفلاتر
              </button>
            </div>
          )}

          {!isLoading && !error && products.length > 0 && (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* الترقيم */}
              {meta.totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={filters.page <= 1}
                    onClick={() => updateFilter("page", filters.page - 1)}
                    aria-label="الصفحة السابقة"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-light-2 bg-background text-gray-dark-2 disabled:opacity-40 hover:border-berry"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>

                  {Array.from({ length: meta.totalPages }).map((_, idx) => {
                    const pageNum = idx + 1;
                    const active = pageNum === filters.page;
                    return (
                      <button
                        key={`page-${pageNum}`}
                        type="button"
                        onClick={() => updateFilter("page", pageNum)}
                        className={`h-9 min-w-9 rounded-full px-3 text-xs font-medium transition-colors ${
                          active
                            ? "bg-berry text-background"
                            : "border border-gray-light-2 bg-background text-gray-dark-2 hover:border-berry"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    disabled={filters.page >= meta.totalPages}
                    onClick={() => updateFilter("page", filters.page + 1)}
                    aria-label="الصفحة التالية"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-light-2 bg-background text-gray-dark-2 disabled:opacity-40 hover:border-berry"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* درج الفلاتر للموبايل */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 lg:hidden">
          <div className="relative h-full w-80 max-w-full overflow-y-auto bg-background p-4">
            <div className="mb-3 flex justify-start">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="إغلاق الفلاتر"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-light-2 text-gray-dark-2"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ProductsFiltersSidebar
              filters={filters}
              onFilterChange={(k, v) => {
                updateFilter(k, v);
              }}
              onReset={resetFilters}
            />
          </div>
        </div>
      )}
    </section>
  );
}