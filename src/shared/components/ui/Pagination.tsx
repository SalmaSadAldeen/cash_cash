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

export function Pagination({ page, totalPages, onPageChange, className = "" }: PaginationProps) {
  const pagination = usePagination({ page, totalPages, onPageChange });

  if (pagination.totalPages <= 1) return null;

  return (
    <nav dir="rtl" aria-label="التنقل بين الصفحات" className={`mt-8 flex items-center justify-center gap-2 ${className}`}>
      <button
        type="button"
        disabled={pagination.isFirstPage}
        onClick={pagination.previousPage}
        aria-label="الصفحة السابقة"
        className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-light-2 bg-background text-gray-dark-2 hover:border-berry-dark-2 disabled:opacity-40"
      >
        <ChevronRight className="h-4 w-4" />
      </button>

      {pagination.pages.map((item) =>
        typeof item === "number" ? (
          <button
            key={item}
            type="button"
            onClick={() => pagination.goToPage(item)}
            aria-current={item === pagination.page ? "page" : undefined}
            className={`h-9 min-w-9 rounded-full px-3 text-xs font-medium transition-colors ${
              item === pagination.page
                ? "bg-berry-dark-2 text-background"
                : "border border-gray-light-2 bg-background text-gray-dark-2 hover:border-berry-dark-2"
            }`}
          >
            {item}
          </button>
        ) : (
          <span key={item} className="px-1 text-xs text-gray">…</span>
        )
      )}

      <button
        type="button"
        disabled={pagination.isLastPage}
        onClick={pagination.nextPage}
        aria-label="الصفحة التالية"
        className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-light-2 bg-background text-gray-dark-2 hover:border-berry-dark-2 disabled:opacity-40"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
    </nav>
  );
}
