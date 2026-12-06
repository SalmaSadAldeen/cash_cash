"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { usePagination } from "@/shared/lib/use-pagination";

export interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
  className = "",
}: PaginationProps) {
  const pagination = usePagination({ page, totalPages, onPageChange });

  if (pagination.totalPages <= 1) return null;

  return (
    <nav
      dir="rtl"
      aria-label="التنقل بين الصفحات"
      className={`mt-8 flex items-center justify-center gap-2 font-sans ${className}`}
    >
      <button
        type="button"
        disabled={pagination.isFirstPage}
        onClick={pagination.previousPage}
        aria-label="الصفحة السابقة"
        className="flex h-11 w-11 items-center justify-center rounded-full border border-gray-light-2 bg-white text-[#5F123A] transition-colors hover:bg-[#5F123A1A]/60 disabled:opacity-40 disabled:hover:bg-white"
      >
        <ChevronRight className="h-4 w-4" />
      </button>

      {pagination.pages.map((item, idx) =>
        typeof item === "number" ? (
          <button
            key={item}
            type="button"
            onClick={() => pagination.goToPage(item)}
            aria-current={item === pagination.page ? "page" : undefined}
            className={`h-11 min-w-11 rounded-full px-3 text-sm transition-colors ${
              item === pagination.page
                ? "bg-[#5F123A1A] font-bold text-[#5F123A]"
                : "border border-gray-light-2 bg-white font-medium text-[#5F123A] hover:bg-[#5F123A1A]/60"
            }`}
          >
            {item}
          </button>
        ) : (
          <span
            key={`ellipsis-${idx}`}
            className="px-1 text-xs font-medium text-[#5F123A]"
          >
            …
          </span>
        )
      )}

      <button
        type="button"
        disabled={pagination.isLastPage}
        onClick={pagination.nextPage}
        aria-label="الصفحة التالية"
        className="flex h-11 w-11 items-center justify-center rounded-full border border-gray-light-2 bg-white text-[#5F123A] transition-colors hover:bg-[#5F123A1A]/60 disabled:opacity-40 disabled:hover:bg-white"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
    </nav>
  );
}