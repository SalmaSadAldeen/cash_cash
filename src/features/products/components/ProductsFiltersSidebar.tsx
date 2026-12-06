"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import type { ProductItemKind, ThemeOption } from "../api/products.api";
import type { UseProductsFilters } from "../hooks/use-products";

export interface ProductsFiltersSidebarProps {
  filters: UseProductsFilters;
  onFilterChange: <K extends keyof UseProductsFilters>(
    key: K,
    value: UseProductsFilters[K]
  ) => void;
  onReset: () => void;
  themes?: ThemeOption[];
  themesError?: boolean;
  onRetryThemes?: () => void;
  priceRangeError?: boolean;
  className?: string;
}

const KIND_OPTIONS: Array<{ value: ProductItemKind; label: string }> = [
  { value: "ALL", label: "الكل" },
  { value: "READY_MADE_PACKAGE", label: "بكجات جاهزة" },
  { value: "INDIVIDUAL_ITEMS", label: "قطع مفردة" },
];

function FilterSection({
  title,
  defaultOpen = true,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(defaultOpen);

  return (
    <div className="border-b border-gray-light-2/70 py-3 last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex min-h-11 cursor-pointer items-center justify-between text-sm text-gray-dark-2 transition-colors hover:text-berry-dark-2"
      >
        <span>{title}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-gray transition-transform duration-200 ${
            open ? "rotate-180 text-berry-dark-2" : ""
          }`}
        />
      </button>

      {open && <div className="mt-2.5">{children}</div>}
    </div>
  );
}

export function ProductsFiltersSidebar({
  filters,
  onFilterChange,
  onReset,
  themes = [],
  themesError = false,
  onRetryThemes,
  className = "",
  priceRangeError = false,
}: ProductsFiltersSidebarProps) {
  return (
    <aside
      dir="rtl"
      className={`no-scrollbar w-full rounded-[20px] border border-gray-light-2/70 bg-background p-4 font-sans lg:sticky lg:top-36 lg:max-h-[calc(100vh-10rem)] lg:w-[228px] lg:shrink-0 lg:overflow-y-auto ${className}`}
    >
      <div className="flex items-center justify-between border-b border-gray-light-2/70 pb-2.5">
        <h2 className="text-xs font-bold text-gray-dark-2">فلترة النتائج</h2>
        <button
          type="button"
          onClick={onReset}
          className="min-h-11 px-1 text-sm font-medium text-berry-dark-2 underline-offset-2 hover:underline"
        >
          مسح الكل
        </button>
      </div>

      <FilterSection title="النوع">
        <div className="space-y-2">
          {KIND_OPTIONS.map((opt) => {
            const active = filters.kind === opt.value;
            return (
              <label
                key={opt.value}
                className="flex cursor-pointer items-center justify-between text-xs text-gray-dark-2"
              >
                <span>{opt.label}</span>
                <input
                  type="radio"
                  name="product-kind"
                  checked={active}
                  onChange={() => onFilterChange("kind", opt.value)}
                  className="h-4 w-4 accent-berry-dark-2"
                />
              </label>
            );
          })}
        </div>
      </FilterSection>

      <FilterSection title="السعر">
        <p className="mb-2 text-[10px] text-gray">
          الأسعار بالليرة السورية الجديدة
        </p>

        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <label className="block px-1 text-[10px] text-gray">من</label>
            <div className="flex h-11 items-center justify-between rounded-[14px] border border-gray-light-2 bg-background px-2 text-sm text-gray-dark-2 focus-within:border-berry-dark-2">
              <span className="shrink-0 text-[10px] text-gray">ل.س</span>
              <input
                id="product-price-min"
                type="number"
                min={0}
                inputMode="decimal"
                value={filters.minPrice}
                onChange={(e) => onFilterChange("minPrice", e.target.value)}
                className="w-full bg-transparent text-left text-sm outline-none placeholder:text-gray-light-1"
                aria-label="السعر من"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block px-1 text-[10px] text-gray">إلى</label>
            <div className="flex h-11 items-center justify-between rounded-[14px] border border-gray-light-2 bg-background px-2 text-sm text-gray-dark-2 focus-within:border-berry-dark-2">
              <span className="shrink-0 text-[10px] text-gray">ل.س</span>
              <input
                id="product-price-max"
                type="number"
                min={0}
                inputMode="decimal"
                value={filters.maxPrice}
                onChange={(e) => onFilterChange("maxPrice", e.target.value)}
                className="w-full bg-transparent text-left text-sm outline-none placeholder:text-gray-light-1"
                aria-label="السعر إلى"
              />
            </div>
          </div>
        </div>

        {priceRangeError && (
          <p className="mt-2 text-[11px] font-medium text-danger">
            يجب أن يكون سعر «من» أقل من أو يساوي سعر «إلى».
          </p>
        )}
      </FilterSection>

      <FilterSection title="الثيم">
        <div className="space-y-1.5">
          {themesError && (
            <button
              type="button"
              onClick={onRetryThemes}
              className="text-[11px] font-medium text-berry-dark-2 underline-offset-2 hover:underline"
            >
              إعادة تحميل الثيمات
            </button>
          )}
          {themes.map((theme) => {
            const checked = filters.themes.includes(theme.code);
            return (
              <label
                key={theme.code}
                className="flex cursor-pointer items-center justify-between text-xs text-gray-dark-2"
              >
                <span>{theme.name}</span>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() =>
                    onFilterChange(
                      "themes",
                      checked
                        ? filters.themes.filter((code) => code !== theme.code)
                        : [...filters.themes, theme.code]
                    )
                  }
                  className="h-4 w-4 rounded-[4px] border-gray-light-2 accent-berry-dark-2"
                />
              </label>
            );
          })}
        </div>
      </FilterSection>
    </aside>
  );
}
