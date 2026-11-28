"use client";

import * as React from "react";
import { ChevronDown, RotateCcw } from "lucide-react";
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
  "#391024",
  "#834B66",
  "#E59A24",
  "#FCD69C",
  "#C8A2A6",
  "#D9534F",
  "#3B5BDB",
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
    <div className="border-b border-gray-light-2 py-4 last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between text-right text-sm font-medium text-gray-dark-2"
      >
        <span>{title}</span>
        <ChevronDown
          className={`h-4 w-4 text-gray transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && <div className="mt-3">{children}</div>}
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
      className={`w-full rounded-[24px] border border-gray-light-2 bg-background p-4 font-sans lg:w-[228px] lg:shrink-0 ${className}`}
    >
      <div className="flex items-center justify-between pb-3 border-b border-gray-light-2">
        <h2 className="text-sm font-bold text-gray-dark-2">فلترة النتائج</h2>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs text-gray hover:text-berry"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>إعادة ضبط</span>
        </button>
      </div>

      {/* النوع */}
      <FilterSection title="النوع">
        <div className="space-y-2.5">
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
                  className="h-4 w-4 accent-berry"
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
          className="h-10 w-full rounded-[20px] border border-gray-light-2 bg-background px-3 text-xs text-gray-dark-2 outline-none focus:border-berry"
        />
      </FilterSection>

      {/* السعر */}
      <FilterSection title="السعر">
        <p className="mb-2.5 text-[11px] text-gray">
          الأسعار بالليرة السورية الجديدة
        </p>

        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <label className="block px-2 text-[11px] text-gray">من</label>
            <div className="flex h-10 items-center justify-between rounded-[20px] border border-berry bg-background px-2.5 text-xs text-gray-dark-2">
              <span className="shrink-0 text-[11px] font-medium text-berry">
                ل.س
              </span>
              <input
                type="number"
                min={0}
                inputMode="numeric"
                placeholder="50"
                value={filters.minPrice}
                onChange={(e) => onFilterChange("minPrice", e.target.value)}
                className="w-full bg-transparent text-left outline-none placeholder:text-gray-light-1"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block px-2 text-[11px] text-gray">إلى</label>
            <div className="flex h-10 items-center justify-between rounded-[20px] border border-gray-light-2 bg-background px-2.5 text-xs text-gray-dark-2 focus-within:border-berry">
              <span className="shrink-0 text-[11px] text-gray">ل.س</span>
              <input
                type="number"
                min={0}
                inputMode="numeric"
                value={filters.maxPrice}
                onChange={(e) => onFilterChange("maxPrice", e.target.value)}
                className="w-full bg-transparent text-left outline-none placeholder:text-gray-light-1"
              />
            </div>
          </div>
        </div>
      </FilterSection>

      {/* الثيم واللون */}
      <FilterSection title="الثيم واللون">
        <div className="space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-medium text-gray">الثيم</p>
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
                    className="h-4 w-4 rounded-[4px] border-gray-light-2 accent-berry"
                  />
                </label>
              );
            })}
          </div>

          <div className="space-y-2 border-t border-gray-light-2 pt-3">
            <p className="text-xs font-medium text-gray">اللون</p>
            <div className="flex flex-wrap gap-2">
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
                        ? "scale-110 ring-2 ring-berry ring-offset-2"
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