"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import type { ProductCardProps } from "../types/product-card.types";

const DESIGN_COLORS = [
  "#c8a2a6",
  "#f9dbad",
  "#fcb43e",
  "#803e5a",
  "#5f123a",
  "#391024",
];

function formatPriceLabel(price: string): string {
  const numeric = Number(price);
  if (!Number.isNaN(numeric) && numeric > 0) {
    return `ابتداءً من ${numeric.toLocaleString("ar-SY")} ل.س.ج`;
  }
  return `ابتداءً من ${price} ل.س.ج`;
}

const baseBadgeStyle: React.CSSProperties = {
  fontFamily: '"Nizar Cocon Kurdish", sans-serif',
  fontWeight: 500,
  fontSize: "12px",
  lineHeight: "100%",
  letterSpacing: "0%",
  borderColor: "#F9DBAD",
  borderWidth: "1px",
  borderStyle: "solid",
  opacity: 1,
  paddingTop: "4px",
  paddingRight: "10px",
  paddingBottom: "4px",
  paddingLeft: "10px",
};

const packageBadgeStyle: React.CSSProperties = {
  ...baseBadgeStyle,
  backgroundColor: "#E08F25",
  color: "#FFFFFF",
};

const itemBadgeStyle: React.CSSProperties = {
  ...baseBadgeStyle,
  backgroundColor: "#FFFFFF",
  color: "#E08F25",
};

export function ProductCard({ product, className = "" }: ProductCardProps) {
  const visibleColors = DESIGN_COLORS.slice(0, 4);
  const extraColorsCount = Math.max(0, DESIGN_COLORS.length - 4);
  const imageSource = product.imageUrl || product.images?.[0] || null;
  const isOutOfStock = product.stock <= 0 || product.isActive === false;
  const isPackage = product.productType === "READY_MADE_PACKAGE";
  const isItem = product.productType === "INDIVIDUAL_ITEMS";

  return (
    <Link
      href={`/product/${product.id}`}
      style={{ borderRadius: "24px", borderWidth: "1px" }}
      className={`group flex w-full flex-col overflow-hidden border-gray-light-2 bg-background text-right font-sans transition-colors duration-150 hover:border-gray-light-1 ${className}`}
    >
      {/* صورة المنتج */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-tint">
        {isPackage && (
          <span
            style={packageBadgeStyle}
            className="absolute right-3 top-3 z-10 inline-flex items-center justify-center rounded-full whitespace-nowrap"
          >
            بكج
          </span>
        )}
        {isItem && (
          <span
            style={itemBadgeStyle}
            className="absolute right-3 top-3 z-10 inline-flex items-center justify-center rounded-full whitespace-nowrap"
          >
            قطعة
          </span>
        )}
        {imageSource ? (
          <Image
            src={imageSource}
            alt={product.name}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 239px"
            className="object-cover transition-transform duration-200 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-surface-tint text-xs font-medium text-berry-dark-2/70">
            صورة الزينة
          </div>
        )}
      </div>

      {/* محتوى الكارت من الباك + كبسولة الألوان الثابتة */}
      <div className="flex flex-1 flex-col gap-3 px-4 pt-3.5 pb-4">
        <h3 className="min-h-10 line-clamp-2 text-base leading-5 font-bold text-gray-dark-2">
          {product.name}
        </h3>

        {/* كبسولة الألوان (تصميم ثابت) */}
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

        {/* السعر */}
        <div className="mt-auto pt-0.5 text-sm leading-5 font-bold text-berry-dark-2">
          {formatPriceLabel(product.price)}
        </div>

        {/* حالة التوفر / المخزون من الباك */}
        {isOutOfStock ? (
          <span className="text-xs leading-5 font-medium text-danger">
            غير متوفر حالياً
          </span>
        ) : (
          <span className="text-xs leading-5 text-gray">متوفر: {product.stock}</span>
        )}
      </div>
    </Link>
  );
}