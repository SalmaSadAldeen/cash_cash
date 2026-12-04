"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Star, Users } from "lucide-react";
import type { ProductCardProps } from "../types/product-card.types";

function formatPriceLabel(price: string): string {
  const numeric = Number(price);
  if (!Number.isNaN(numeric) && numeric > 0) {
    return `ابتداءً من ${numeric.toLocaleString("ar-SY")} ل.س.ج`;
  }
  return `ابتداءً من ${price} ل.س.ج`;
}

export function ProductCard({ product, className = "" }: ProductCardProps) {
  const badgeLabel =
    product.kind === "package"
      ? "بكج"
      : product.kind === "single"
        ? "قطعة"
        : null;

  const badgeStyle =
    product.kind === "package"
      ? "bg-amber text-background"
      : "bg-background text-amber";

  const visibleColors = (product.colors ?? []).slice(0, 4);
  const extraColorsCount = Math.max(0, (product.colors?.length ?? 0) - 4);
  const imageSource = product.imageUrl || product.images?.[0] || null;

  return (
    <Link
      href={`/product/${product.id}`}
      className={`group flex w-full flex-col overflow-hidden rounded-[24px] border border-gray-light-2 bg-background text-right font-sans transition-colors duration-150 hover:border-gray-light-1 ${className}`}
    >
      {/* صورة المنتج ملاصقة لأعلى وجوانب الكارت */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-tint">
        {imageSource ? (
          <Image
            src={imageSource}
            alt={product.name}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-200 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-surface-tint text-xs font-medium text-berry-dark-2/70">
            صورة الزينة
          </div>
        )}

        {badgeLabel && (
          <span
            className={`absolute top-3 right-3 rounded-full px-3.5 py-1 text-xs font-bold shadow-2xs ${badgeStyle}`}
          >
            {badgeLabel}
          </span>
        )}
      </div>

      {/* محتوى الكارت السفلي */}
      <div className="flex flex-1 flex-col gap-3 px-4 pt-3.5 pb-4">
        {/* الاسم يمين والتقييم (نجمة ثم رقم) يسار */}
        <div className="flex items-center justify-between gap-2">
          <h3 className="truncate text-sm font-bold text-gray-dark-2">
            {product.name}
          </h3>

          {typeof product.rating === "number" && (
            <div className="flex shrink-0 items-center gap-1 text-xs font-medium text-gray-dark-2">
              <Star className="h-3.5 w-3.5 fill-amber text-amber" />
              <span>{product.rating.toFixed(1)}</span>
            </div>
          )}
        </div>

        {/* عدد الضيوف للبكجات */}
        {product.kind === "package" &&
        typeof product.maxGuests === "number" &&
        product.maxGuests > 0 ? (
          <div className="flex items-center gap-1.5 text-xs text-gray">
            <Users className="h-3.5 w-3.5 shrink-0 text-gray-light-1" />
            <span>حتى {product.maxGuests} شخص</span>
          </div>
        ) : (
          <div className="h-4" aria-hidden="true" />
        )}

        {/* كبسولة الألوان كاملة على اليمين */}
        {visibleColors.length > 0 && (
          <div className="flex w-full justify-start">
            <div className="inline-flex items-center gap-2 rounded-full bg-gray-light-2/35 px-3 py-1.5">
              <div className="flex items-center gap-1.5">
                {visibleColors.map((hex, idx) => (
                  <span
                    key={`${product.id}-color-${idx}`}
                    style={{ backgroundColor: hex }}
                    className={`h-3.5 w-3.5 rounded-full ${
                      idx === 0
                        ? "ring-1 ring-gray-dark-2 ring-offset-1"
                        : "border border-black/10"
                    }`}
                    aria-hidden="true"
                  />
                ))}
              </div>
              {extraColorsCount > 0 && (
                <span className="text-[11px] font-medium text-gray">
                  +{extraColorsCount}
                </span>
              )}
            </div>
          </div>
        )}

        {/* السعر */}
        <div className="mt-auto pt-0.5 text-xs font-bold text-berry-dark-2">
          {formatPriceLabel(product.price)}
        </div>

        {/* وصف المنتج و معلومات المخزون */}
        {product.description && (
          <p className="line-clamp-2 text-[11px] leading-5 text-gray">
            {product.description}
          </p>
        )}

        {product.stock <= 0 || product.isActive === false ? (
          <span className="text-[11px] font-medium text-danger">غير متوفر حالياً</span>
        ) : (
          <span className="text-[11px] text-gray">متوفر: {product.stock}</span>
        )}
      </div>
    </Link>
  );
}
