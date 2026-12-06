"use client";

import { ProductCard } from "@/features/products/components/ProductCard";
import type { Product } from "@/features/products/api/products.api";

const RECOMMENDATION_COUNT = 8;

function Skeleton({ className }: { className: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-full bg-gray-light-2/60 ${className}`}
    />
  );
}

export function CartRecommendationsSkeleton() {
  return (
    <section
      className="mt-3 min-w-0 sm:-mx-[60px]"
      dir="rtl"
      aria-hidden="true"
    >
      <div className="px-4 sm:px-[60px]">
        <Skeleton className="h-6 w-32" />
      </div>
      <div
        dir="rtl"
        className="no-scrollbar mt-4 flex gap-3 overflow-x-auto pb-2 ps-4 sm:ps-[60px]"
      >
        {Array.from({ length: RECOMMENDATION_COUNT }, (_, index) => (
          <div
            key={index}
            dir="rtl"
            className="flex h-[326.45px] w-[258.6px] shrink-0 flex-col overflow-hidden rounded-[24px] border border-gray-light-2 bg-background text-right"
          >
            <div className="relative aspect-[4/3] w-full shrink-0 bg-surface-tint">
              <Skeleton className="absolute top-3 right-3 h-5 w-12" />
            </div>
            <div className="flex flex-1 flex-col gap-3 px-4 pt-3.5 pb-4">
              <div className="flex items-center justify-between gap-2">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3.5 w-8" />
              </div>
              <div className="flex items-center gap-1.5">
                <Skeleton className="h-3.5 w-3.5" />
                <Skeleton className="h-3 w-20" />
              </div>
              <div className="flex w-full justify-start">
                <div className="inline-flex items-center gap-2 rounded-full bg-gray-light-2/35 px-3 py-1.5">
                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: 4 }, (_, colorIndex) => (
                      <Skeleton
                        key={colorIndex}
                        className="h-3.5 w-3.5 rounded-full"
                      />
                    ))}
                  </div>
                  <Skeleton className="h-3 w-5" />
                </div>
              </div>
              <Skeleton className="mt-auto h-4 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function CartRecommendations({ products }: { products: Product[] }) {
  return (
    <section className="mt-3 min-w-0 sm:-mx-[60px]" dir="rtl">
      <div className="px-4 sm:px-[60px]">
        <h2 className="text-right font-sans text-[24px] font-bold leading-[100%] text-gray-dark-2">
          قد يناسبك
        </h2>
      </div>

      <div className="mt-4">
        <div
          dir="rtl"
          className="no-scrollbar flex gap-3 overflow-x-auto pb-2 ps-4 sm:ps-[60px]"
        >
          {products.slice(0, RECOMMENDATION_COUNT).map((product) => (
            <div
              key={product.id}
              dir="rtl"
              className="h-[326.45px] w-[258.6px] shrink-0"
            >
              <ProductCard product={product} className="h-full" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
