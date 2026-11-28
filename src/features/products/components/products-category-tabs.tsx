"use client";

import * as React from "react";

export const CATEGORY_TABS = [
  "الكل",
  "أعياد الميلاد",
  "خطوبة",
  "مولود جديد",
  "تخرج",
  "معارض وفعاليات",
  "مناسبات أخرى",
] as const;

export type CategoryTab = (typeof CATEGORY_TABS)[number];

export interface ProductsCategoryTabsProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  className?: string;
}

export function ProductsCategoryTabs({
  selectedCategory,
  onSelectCategory,
  className = "",
}: ProductsCategoryTabsProps) {
  return (
    <div
      dir="rtl"
      role="tablist"
      aria-label="تصنيفات المناسبات"
      className={`no-scrollbar sticky top-20 z-30 -mx-4 mb-6 flex items-center justify-start gap-3 overflow-x-auto bg-surface-bg px-4 py-3.5 text-right font-sans sm:-mx-8 sm:px-8 lg:-mx-14 lg:px-14 ${className}`}
    >
      {CATEGORY_TABS.map((category) => {
        const isActive = selectedCategory === category;
        return (
          <button
            key={category}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectCategory(category)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-medium transition-colors duration-150 ${
              isActive
                ? "bg-berry-dark-2 text-background"
                : "bg-background text-gray hover:text-berry-dark-2"
            }`}
          >
            {category}
          </button>
        );
      })}
    </div>
  );
}