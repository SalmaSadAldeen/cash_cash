"use client";

import * as React from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { ProductSortField, SortOrder } from "../api/products.api";

export interface SortOption {
  label: string;
  sort: ProductSortField;
  order: SortOrder;
}

export const SORT_OPTIONS: SortOption[] = [
  { label: "الأحدث", sort: "createdAt", order: "desc" },
  { label: "السعر: من الأعلى إلى الأقل", sort: "price", order: "desc" },
  { label: "السعر: من الأقل إلى الأعلى", sort: "price", order: "asc" },
  { label: "الاسم: أ - ي", sort: "name", order: "asc" },
];

export interface ProductsSortDropdownProps {
  sort: ProductSortField;
  order: SortOrder;
  onSelectSort: (option: SortOption) => void;
  className?: string;
}

export function ProductsSortDropdown({
  sort,
  order,
  onSelectSort,
  className = "",
}: ProductsSortDropdownProps) {
  const [open, setOpen] = React.useState(false);

  const activeLabel =
    SORT_OPTIONS.find((opt) => opt.sort === sort && opt.order === order)
      ?.label ?? SORT_OPTIONS[0].label;

  return (
    <div dir="rtl" className={`relative shrink-0 text-right font-sans ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex h-11 max-w-[calc(100vw-2rem)] items-center justify-between gap-2.5 whitespace-nowrap rounded-full border border-gray-light-2 bg-surface-bg px-4 text-right text-sm font-medium text-gray-dark-2 transition-colors hover:border-berry-dark-2"
      >
        <span>
          <span className="text-gray">ترتيب حسب</span>{" "}
          <strong className="font-bold text-gray-dark-2">{activeLabel}</strong>
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-gray-dark-2 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute right-0 z-20 mt-1.5 w-[min(15rem,calc(100vw-2rem))] rounded-[20px] border border-gray-light-2/80 bg-background px-2.5 py-2.5 text-right shadow-md">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="mb-2 flex min-h-11 w-full items-center justify-between px-2 py-1 text-right text-sm font-medium text-gray"
          >
            <span>ترتيب حسب</span>
            <ChevronUp className="h-3.5 w-3.5 text-gray" />
          </button>

          <div className="space-y-1">
            {SORT_OPTIONS.map((opt) => {
              const selected = opt.sort === sort && opt.order === order;
              return (
                <button
                  key={`${opt.label}-${opt.sort}-${opt.order}`}
                  type="button"
                  onClick={() => {
                    onSelectSort(opt);
                    setOpen(false);
                  }}
                  className={`flex min-h-11 w-full items-center justify-start rounded-[12px] px-3 py-2 text-right text-sm transition-colors ${
                    selected
                      ? "bg-amber-light-1/50 font-bold text-gray-dark-2"
                      : "font-medium text-gray-dark-2 hover:bg-surface-bg"
                  }`}
                >
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}