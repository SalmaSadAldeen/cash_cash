"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import type { ProductItemKind } from "../api/products.api";
import type { UseProductsFilters } from "../hooks/use-products";

export interface ProductsFiltersSidebarProps {
  filters: UseProductsFilters;
  onFilterChange: <K extends keyof UseProductsFilters>(
    key: K,
    value: UseProductsFilters[K]
  ) => void;
  onReset: () => void;
  className?: string;
}

const KIND_OPTIONS: Array<{ value: ProductItemKind; label: string }> = [
  { value: "all", label: "الكل" },
  { value: "package", label: "بكجات جاهزة" },
  { value: "single", label: "قطع مفردة" },
];

const THEME_OPTIONS = ["فضاء", "أميرات", "حكايات", "حديقة"];

const COLOR_SWATCHES = [
  "#c8a2a6",
  "#f9dbad",
  "#fcb43e",
  "#803e5a",
  "#5f123a",
  "#391024",
  "#e05252",
  "#3b5bdb",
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
        className="flex w-full items-center justify-between text-right text-xs font-bold text-gray-dark-2 transition-colors hover:text-berry-dark-2"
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
  className = "",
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
          className="text-[11px] font-medium text-berry-dark-2 underline-offset-2 hover:underline"
        >
          مسح الكل
        </button>
      </div>

      {/* النوع */}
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
                  className="h-3.5 w-3.5 accent-berry-dark-2"
                />
              </label>
            );
          })}
        </div>
      </FilterSection>

      {/* متوفر بتاريخ */}
      <FilterSection title="متوفر بتاريخ">
        <input
          type="date"
          value={filters.date}
          onChange={(e) => onFilterChange("date", e.target.value)}
          className="h-9 w-full rounded-[14px] border border-gray-light-2 bg-background px-2.5 text-xs text-gray-dark-2 outline-none focus:border-berry-dark-2"
        />
      </FilterSection>

      {/* السعر */}
      <FilterSection title="السعر">
        <p className="mb-2 text-[10px] text-gray">
          الأسعار بالليرة السورية الجديدة
        </p>

        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <label className="block px-1 text-[10px] text-gray">من</label>
            <div className="flex h-9 items-center justify-between rounded-[14px] border border-gray-light-2 bg-background px-2 text-xs text-gray-dark-2 focus-within:border-berry-dark-2">
              <span className="shrink-0 text-[10px] text-gray">ل.س</span>
              <input
                type="number"
                min={0}
                inputMode="numeric"
                value={filters.minPrice}
                onChange={(e) => onFilterChange("minPrice", e.target.value)}
                className="w-full bg-transparent text-left text-xs outline-none placeholder:text-gray-light-1"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block px-1 text-[10px] text-gray">إلى</label>
            <div className="flex h-9 items-center justify-between rounded-[14px] border border-gray-light-2 bg-background px-2 text-xs text-gray-dark-2 focus-within:border-berry-dark-2">
              <span className="shrink-0 text-[10px] text-gray">ل.س</span>
              <input
                type="number"
                min={0}
                inputMode="numeric"
                value={filters.maxPrice}
                onChange={(e) => onFilterChange("maxPrice", e.target.value)}
                className="w-full bg-transparent text-left text-xs outline-none placeholder:text-gray-light-1"
              />
            </div>
          </div>
        </div>
      </FilterSection>

      {/* الثيم واللون */}
      <FilterSection title="الثيم واللون">
        <div className="space-y-3">
          <div className="space-y-1.5">
            <p className="text-[11px] font-medium text-gray">الثيم</p>
            {THEME_OPTIONS.map((theme) => {
              const checked = filters.theme === theme;
              return (
                <label
                  key={theme}
                  className="flex cursor-pointer items-center justify-between text-xs text-gray-dark-2"
                >
                  <span>{theme}</span>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      onFilterChange("theme", checked ? "" : theme)
                    }
                    className="h-3.5 w-3.5 rounded-[4px] border-gray-light-2 accent-berry-dark-2"
                  />
                </label>
              );
            })}
          </div>

          <div className="space-y-2 border-t border-gray-light-2/70 pt-2.5">
            <p className="text-[11px] font-medium text-gray">اللون</p>
            <div className="grid grid-cols-4 gap-2 justify-items-center">
              {COLOR_SWATCHES.map((hex) => {
                const selected = filters.color === hex;
                return (
                  <button
                    key={hex}
                    type="button"
                    onClick={() =>
                      onFilterChange("color", selected ? "" : hex)
                    }
                    style={{ backgroundColor: hex }}
                    aria-label={`اللون ${hex}`}
                    className={`h-6 w-6 rounded-full border transition-transform ${
                      selected
                        ? "scale-110 ring-2 ring-berry-dark-2 ring-offset-1"
                        : "border-black/10 hover:scale-105"
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </FilterSection>
    </aside>
  );
}