"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Star, Users } from "lucide-react";
import type { Product } from "../api/products.api";

export interface ProductCardProps {
  product: Product;
  className?: string;
}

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

  const visibleColors = (product.colors ?? []).slice(0, 4);
  const extraColorsCount = Math.max(0, (product.colors?.length ?? 0) - 4);

  return (
    <Link
      href={`/products/${product.id}`}
      className={`group flex w-full flex-col gap-3 rounded-[24px] border border-[#D8D8D8] bg-background p-3 font-sans text-right transition-colors duration-150 hover:border-berry ${className}`}
    >
      {/* صورة المنتج */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[18px] bg-surface-tint">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-200 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-gray">
            لا توجد صورة متوفرة
          </div>
        )}

        {badgeLabel && (
          <span className="absolute top-2.5 right-2.5 rounded-full bg-background/95 px-2.5 py-0.5 text-[11px] font-medium text-gray-dark-2 shadow-xs">
            {badgeLabel}
          </span>
        )}
      </div>

      {/* التقييم والاسم وعدد الضيوف */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="truncate text-sm font-medium text-gray-dark-2 group-hover:text-berry">
            {product.name}
          </h3>

          {typeof product.rating === "number" && (
            <div className="flex shrink-0 items-center gap-1 text-xs font-medium text-gray-dark-2">
              <span>{product.rating.toFixed(1)}</span>
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            </div>
          )}
        </div>

        {typeof product.maxGuests === "number" && product.maxGuests > 0 && (
          <div className="flex items-center gap-1.5 text-xs text-gray">
            <Users className="h-3.5 w-3.5 shrink-0 text-gray-light-1" />
            <span>حتى {product.maxGuests} شخص</span>
          </div>
        )}
      </div>

      {/* نقاط الألوان */}
      {visibleColors.length > 0 && (
        <div className="flex items-center gap-1.5">
          {extraColorsCount > 0 && (
            <span className="text-[11px] font-medium text-gray">
              +{extraColorsCount}
            </span>
          )}
          <div className="flex items-center gap-1">
            {visibleColors.map((hex, idx) => (
              <span
                key={`${product.id}-color-${idx}`}
                style={{ backgroundColor: hex }}
                className="h-3 w-3 rounded-full border border-black/10"
                aria-hidden="true"
              />
            ))}
          </div>
        </div>
      )}

      {/* السعر */}
      <div className="mt-auto pt-0.5 text-xs font-medium text-berry">
        {formatPriceLabel(product.price)}
      </div>
    </Link>
  );
}