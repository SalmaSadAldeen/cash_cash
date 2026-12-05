
"use client";

import * as React from "react";

export interface CategoryTabOption {
  label: string;
  value?: string;
}

export const CATEGORY_TABS: readonly CategoryTabOption[] = [
  { label: "الكل", value: undefined },
  { label: "اعياد ميلاد", value: "اعياد ميلاد" },
  { label: "اعراس و خطبة", value: "اعراس و خطبة" },
  { label: "ولادة", value: "ولادة" },
  { label: "تخرج", value: "تخرج" },
  { label: "زينة موسمية", value: "زينة موسمية" },
] as const;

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
  const isAllSelected =
    !selectedCategory ||
    selectedCategory === "الكل" ||
    selectedCategory === "";

  return (
    <div
      dir="rtl"
      role="tablist"
      aria-label="تصنيفات المناسبات"
      className={`
        sticky top-20 z-30
        flex h-[61px] w-full
        items-center justify-start
        gap-[24px]
        overflow-x-auto
        bg-surface-bg
        px-0 py-[12px]
        text-right font-sans
        no-scrollbar
        ${className}
      `}
    >
      {CATEGORY_TABS.map((tab) => {
        const isActive =
          tab.value === undefined
            ? isAllSelected
            : selectedCategory === tab.value;

        return (
          <button
            key={tab.label}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() =>
              onSelectCategory(tab.value ?? "الكل")
            }
            className={`
              box-border
              flex h-[37px]
              min-w-[100px]
              shrink-0
              items-center justify-center
              rounded-[100px]
              px-[12px] py-[8px]
              whitespace-nowrap
              text-[16px]
              leading-[21px]
              tracking-normal
              transition-colors duration-150
              ${
                isActive
                  ? "bg-[#5F123A1A] font-bold text-[#5F123A]"
                  : "bg-white font-light text-[#474747] hover:text-[#5F123A]"
              }
            `}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
