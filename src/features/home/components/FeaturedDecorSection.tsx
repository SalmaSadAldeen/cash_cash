"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProductCard } from "@/features/products/components/ProductCard";
import type { ProductCardProps } from "../../products/types/product-card.types.ts";
import { getProductsApi } from "@/features/products/api/products.api";
import { normalizeApiError } from "@/shared/lib/api-error";

type ProductItem = ProductCardProps["product"];

export function FeaturedDecorSection() {
  const [products, setProducts] = React.useState<ProductItem[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [isVisible, setIsVisible] = React.useState(false);

  const gridRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const controller = new AbortController();
    let isMounted = true;

    async function fetchFeaturedProducts() {
      try {
        setIsLoading(true);
        setErrorMessage(null);

        const res = await getProductsApi(
          {
            page: 1,
            limit: 6,
            sort: "createdAt",
            order: "desc",
          },
          controller.signal
        );

        if (!isMounted || controller.signal.aborted) return;
        const items = Array.isArray(res?.data) ? res.data.slice(0, 6) : [];
        setProducts(items as ProductItem[]);
      } catch (err) {
        if (!isMounted || controller.signal.aborted) return;
        const normalized = normalizeApiError(err);
        setErrorMessage(
          normalized?.message ||
            "تعذّر تحميل المنتجات حالياً، يرجى المحاولة لاحقاً."
        );
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    fetchFeaturedProducts();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, []);

  // دخول ألبومي بطيء من اليمين إلى اليسار عند وصول القسم للواجهة
  React.useEffect(() => {
    if (isLoading || products.length === 0) return;

    const el = gridRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -20px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [isLoading, products.length]);

  return (
    <section
      dir="rtl"
      className="w-full overflow-x-clip bg-surface-bg px-4 py-10 text-right font-sans sm:px-8 lg:px-14"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* الهيدر العلوي: العنوان والوصف يمين + زر اكتشف كل الزينة يسار */}
        <div className="mb-6 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-extrabold tracking-tight text-gray-dark-2 sm:text-2xl">
              اخترناها إلك
            </h2>
            <p className="text-xs text-gray sm:text-sm">
              بكجات وقطع زينة بتعطي مناسبتك لمسة مميزة
            </p>
          </div>

          <Link
            href="/products"
            className="group inline-flex shrink-0 items-center gap-2.5 rounded-full border border-berry-dark-2 bg-background px-5 py-2.5 text-xs font-medium text-berry-dark-2 shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-berry-dark-2 hover:text-background sm:text-sm"
          >
            <span>اكتشف كل الزينة</span>
            <ArrowLeft className="h-4 w-4 text-berry-dark-2 transition-transform duration-200 group-hover:-translate-x-1 group-hover:text-background" />
          </Link>
        </div>

        {/* حالة التحميل */}
        {isLoading && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={`featured-skeleton-${index}`}
                className="flex flex-col overflow-hidden rounded-[24px] border border-gray-light-2 bg-background"
              >
                <div className="aspect-[4/3] w-full animate-pulse bg-surface-tint" />
                <div className="space-y-3 p-4">
                  <div className="h-4 w-3/4 animate-pulse rounded bg-gray-light-2/60" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-gray-light-2/50" />
                  <div className="h-4 w-2/3 animate-pulse rounded bg-gray-light-2/60" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* حالة الخطأ */}
        {!isLoading && errorMessage && (
          <div className="rounded-[24px] border border-danger/30 bg-danger/5 px-6 py-8 text-center text-sm text-danger">
            {errorMessage}
          </div>
        )}

        {/* حالة عدم وجود منتجات */}
        {!isLoading && !errorMessage && products.length === 0 && (
          <div className="rounded-[24px] border border-gray-light-2 bg-background px-6 py-8 text-center text-sm text-gray">
            لا توجد قطع زينة متاحة حالياً.
          </div>
        )}

        {/* شبكة الكروت الست: انزلاق أفقي بطيء من اليمين لليسار كألبوم */}
        {!isLoading && !errorMessage && products.length > 0 && (
          <div
            ref={gridRef}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6"
          >
            {products.map((product, index) => (
              <div
                key={product.id}
                style={{
                  transitionDelay: isVisible ? `${index * 160}ms` : "0ms",
                }}
                className={`will-change-transform transition-[transform,opacity] duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isVisible
                    ? "translate-x-0 opacity-100"
                    : "translate-x-16 opacity-0"
                }`}
              >
                <ProductCard
                  product={product}
                  className="transition-transform duration-300 hover:-translate-y-1"
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}