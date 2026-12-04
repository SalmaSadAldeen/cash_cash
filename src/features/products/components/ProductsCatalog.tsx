"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal, X } from "lucide-react";
import { useProducts } from "../hooks/use-products";
import { ProductCard } from "./ProductCard";
import { ProductsCategoryTabs } from "./ProductsCategoryTabs";
import { ProductsFiltersSidebar } from "./ProductsFiltersSidebar";
import {
  ProductsSortDropdown,
  type SortOption,
} from "./ProductsSortDropdown";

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

  const handleSelectSort = (opt: SortOption) => {
    updateFilter("sort", opt.sort);
    updateFilter("order", opt.order);
  };

  return (
    <section
      dir="rtl"
      className="w-full bg-surface-bg px-4 pb-12 text-right font-sans sm:px-8 lg:px-14"
    >
      {/* شريط التصنيفات العلوية الثابت مع الهيدر */}
      <ProductsCategoryTabs
        selectedCategory={filters.category}
        onSelectCategory={(category) => updateFilter("category", category)}
      />

      {/* المحتوى الرئيسي: سايدبار الفلاتر الثابت يمين + منطقة المنتجات مع الترتيب */}
      <div className="flex items-start justify-start gap-6">
        <ProductsFiltersSidebar
          filters={filters}
          onFilterChange={updateFilter}
          onReset={resetFilters}
          className="hidden lg:block"
        />

        {/* قسم المنتجات + قائمة ترتيب حسب يتحركان معاً */}
        <div className="min-w-0 flex-1">
          <div className="mb-5 flex flex-wrap items-center justify-start gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-gray-light-2 bg-surface-bg px-4 py-2 text-xs font-medium text-gray-dark-2 hover:border-berry-dark-2 lg:hidden"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-berry-dark-2" />
              <span>فلترة النتائج</span>
            </button>

            {/* قائمة ترتيب حسب على اليمين بنفس لون الخلفية */}
            <ProductsSortDropdown
              sort={filters.sort}
              order={filters.order}
              onSelectSort={handleSelectSort}
            />
          </div>

          {/* حقل البحث */}
          <div className="mb-5">
            <label className="relative w-full sm:w-64">
              <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray" />
              <input
                type="search"
                value={filters.q}
                onChange={(event) => updateFilter("q", event.target.value)}
                placeholder="ابحث عن منتج"
                aria-label="البحث عن منتج"
                className="h-9 w-full rounded-[14px] border border-gray-light-2 bg-surface-bg pr-9 pl-3 text-xs text-gray-dark-2 outline-none placeholder:text-gray focus:border-berry-dark-2"
              />
            </label>
          </div>

          {isLoading && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={`skeleton-${idx}`} className="flex flex-col gap-2.5 rounded-[24px] border border-gray-light-2/80 bg-background p-3" > <div className="aspect-[4/3] w-full animate-pulse rounded-[16px] bg-surface-bg" /> <div className="h-4 w-2/3 animate-pulse rounded-full bg-surface-bg" /> <div className="h-3 w-1/2 animate-pulse rounded-full bg-surface-bg" /> <div className="h-4 w-1/3 animate-pulse rounded-full bg-surface-bg" /> </div> ))} </div> )}  {!isLoading && error && ( <div className="flex flex-col items-center justify-center rounded-[24px] border border-danger/30 bg-background px-6 py-12 text-center"> <p className="mb-3 text-sm font-medium text-danger"> {error.userMessage} </p> <button type="button" onClick={refetch} className="rounded-full bg-berry-dark-2 px-5 py-2 text-xs font-medium text-background hover:opacity-95" > إعادة المحاولة </button> </div> )}  {!isLoading && !error && products.length === 0 && ( <div className="flex flex-col items-center justify-center rounded-[24px] border border-gray-light-2 bg-background px-6 py-14 text-center"> <p className="mb-1 text-sm font-medium text-gray-dark-2"> لا توجد منتجات مطابقة للفلاتر الحالية. </p> <p className="mb-4 text-xs text-gray"> جرّب تغيير التصنيف أو السعر أو إعادة ضبط الفلاتر. </p> <button type="button" onClick={resetFilters} className="rounded-full bg-berry-dark-2 px-5 py-2 text-xs font-medium text-background hover:opacity-95" > إعادة ضبط الفلاتر </button> </div> )}  {!isLoading && !error && products.length > 0 && ( <> <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4"> {products.map((product) => ( <ProductCard key={product.id} product={product} /> ))} </div>  {/* الترقيم */} {meta.totalPages > 1 && ( <div className="mt-8 flex items-center justify-center gap-2"> <button type="button" disabled={filters.page <= 1} onClick={() => updateFilter("page", filters.page - 1)} aria-label="الصفحة السابقة" className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-light-2 bg-background text-gray-dark-2 disabled:opacity-40 hover:border-berry-dark-2" > <ChevronRight className="h-4 w-4" /> </button>  {Array.from({ length: meta.totalPages }).map((_, idx) => { const pageNum = idx + 1; const active = pageNum === filters.page; return ( <button key={`page-${pageNum}`}
                        type="button"
                        onClick={() => updateFilter("page", pageNum)}
                        className={`h-9 min-w-9 rounded-full px-3 text-xs font-medium transition-colors ${
                          active
                            ? "bg-berry-dark-2 text-background"
                            : "border border-gray-light-2 bg-background text-gray-dark-2 hover:border-berry-dark-2"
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
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-light-2 bg-background text-gray-dark-2 disabled:opacity-40 hover:border-berry-dark-2"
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
          <div className="no-scrollbar relative h-full w-80 max-w-full overflow-y-auto bg-surface-bg p-4 text-right">
            <div className="mb-3 flex justify-start">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="إغلاق الفلاتر"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-light-2 bg-background text-gray-dark-2"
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