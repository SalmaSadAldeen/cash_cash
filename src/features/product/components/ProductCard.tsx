"use client";

import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";

import type { Product } from "@/features/product/types/product.types";

type ProductCardProps = {
  product: Product;
};

export function ProductCard({ product }: ProductCardProps) {
  const displayImage = product.cardImage ?? product.images[0] ?? "";
  const isPackage =
    "isPackage" in product && typeof product.isPackage === "boolean"
      ? product.isPackage
      : "type" in product && product.type === "package";
  const itemTypeLabel = isPackage ? "بكج" : "قطعة";

  return (
    <Link
      href={`/product/${product.id}`}
      aria-label={`عرض تفاصيل ${product.title}`}
      className="group block min-w-0 overflow-hidden rounded-2xl border border-gray-light-2 bg-background"
      dir="rtl"
    >
      <article>
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-t-2xl bg-surface-bg">
          {displayImage ? (
            <Image
              src={displayImage}
              alt={product.title}
              fill
              sizes="(max-width: 768px) 100vw, 25vw"
              className="object-cover transition-transform duration-300 ease-out group-hover:scale-105 lg:aspect-auto lg:min-h-0 lg:flex-1"
              unoptimized
            />
          ) : null}
          {product.category ? (
            <span className="absolute right-3 top-3 rounded-full bg-background px-3 py-1 text-[12px] font-bold text-amber-dark-1">
              {product.category}
            </span>
          ) : null}
          <span
            style={{
              fontFamily: '"Nizar Cocon Kurdish", sans-serif',
              fontWeight: 300,
              fontSize: "12px",
              lineHeight: "100%",
              letterSpacing: "0%",
              backgroundColor: "#E08F25",
              borderColor: "#F9DBAD",
              borderWidth: "1px",
              borderStyle: "solid",
              gap: "10px",
              paddingTop: "4px",
              paddingRight: "8px",
              paddingBottom: "4px",
              paddingLeft: "8px",
            }}
            className="absolute bottom-3 left-3 inline-flex h-[22px] min-w-[51px] items-center justify-center rounded-full text-white"
          >
            {itemTypeLabel}
          </span>
        </div>

        <div className="flex flex-col gap-2 px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <h3 className="truncate text-right font-sans text-[16px] font-bold leading-[100%] tracking-[0] text-gray-dark-2">
              {product.title}
            </h3>
            <div className="flex shrink-0 items-center gap-1 text-[14px] font-bold text-gray-dark-2">
              <Star
                className="h-4 w-4 fill-amber text-amber"
                aria-hidden="true"
              />
              <span>{product.rating.toFixed(1)}</span>
            </div>
          </div>
          <div className="flex items-center justify-between gap-3">
            {product.colors.length > 0 ? (
              <div
                className="flex items-center gap-1.5"
                aria-label="ألوان المنتج"
              >
                {product.colors.map((color) => (
                  <span
                    key={color.name}
                    className="h-3 w-3 rounded-full border border-gray-light-2"
                    style={{ backgroundColor: color.value }}
                    title={color.label}
                  />
                ))}
              </div>
            ) : (
              <span />
            )}
            <p className="shrink-0 text-right font-sans text-[14px] font-bold leading-[100%] tracking-[0] text-amber">
              {product.priceRaw ?? product.price} {product.currency}
            </p>
          </div>
        </div>
      </article>
    </Link>
  );
}