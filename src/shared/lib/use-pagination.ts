"use client";

import * as React from "react";

export interface UsePaginationOptions {
  page: number;
  totalPages: number;
  siblingCount?: number;
  onPageChange: (page: number) => void;
}

export function usePagination({
  page,
  totalPages,
  siblingCount = 1,
  onPageChange,
}: UsePaginationOptions) {
  const safeTotalPages = Math.max(1, totalPages);
  const safePage = Math.min(Math.max(1, page), safeTotalPages);

  const goToPage = React.useCallback(
    (nextPage: number) => {
      const target = Math.min(Math.max(1, nextPage), safeTotalPages);
      if (target !== safePage) onPageChange(target);
    },
    [onPageChange, safePage, safeTotalPages]
  );

  const pages = React.useMemo(() => {
    const set = new Set<number>([1, safeTotalPages]);
    for (let current = safePage - siblingCount; current <= safePage + siblingCount; current += 1) {
      if (current >= 1 && current <= safeTotalPages) set.add(current);
    }

    const sorted = [...set].sort((a, b) => a - b);
    const result: Array<number | "ellipsis-left" | "ellipsis-right"> = [];
    let previous = 0;
    sorted.forEach((current) => {
      if (previous && current - previous > 1) {
        result.push(previous < safePage - siblingCount ? "ellipsis-left" : "ellipsis-right");
      }
      result.push(current);
      previous = current;
    });
    return result;
  }, [safePage, safeTotalPages, siblingCount]);

  return {
    page: safePage,
    totalPages: safeTotalPages,
    pages,
    isFirstPage: safePage <= 1,
    isLastPage: safePage >= safeTotalPages,
    previousPage: () => goToPage(safePage - 1),
    nextPage: () => goToPage(safePage + 1),
    goToPage,
  };
}
