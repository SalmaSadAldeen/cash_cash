"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Star, Users } from "lucide-react";

export interface LandingCardItem {
  id: number | string;
  name: string;
  imageUrl: string;
  price: string;
  rating?: number;
  kind?: "package" | "single";
  maxGuests?: number;
  colors?: string[];
  href?: string;
}

export interface LandingProductCardProps {
  item: LandingCardItem;
  className?: string;
}

function formatPriceLabel(price: string): string {
  const numeric = Number(price);
  if (!Number.isNaN(numeric) && numeric > 0) {
    return `ابتداءً من ${numeric.toLocaleString("ar-SY")} ل.س.ج`;
  }
  return `ابتداءً من ${price} ل.س.ج`;
}

export function LandingProductCard({
  item,
  className = "",
}: LandingProductCardProps) {
  const badgeLabel =
    item.kind === "package" ? "بكج" : item.kind === "single" ? "قطعة" : null;

  const badgeStyle =
    item.kind === "package"
      ? "bg-amber text-background"
      : "bg-background text-amber";

  const visibleColors = (item.colors ?? []).slice(0, 4);
  const extraColorsCount = Math.max(0, (item.colors?.length ?? 0) - 4);
  const targetHref = item.href
    ? item.href.replace(/^\/products\//, "/product/")
    : `/product/${item.id}`;

  return (
    <Link
      href={targetHref}
      className={`group flex w-full flex-col overflow-hidden rounded-[24px] border border-gray-light-2 bg-background text-right font-sans transition-colors duration-200 hover:border-gray-light-1 ${className}`}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-bg">
        <Image
          src={item.imageUrl}
          alt={item.name}
          fill
          unoptimized
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.008]"
        />

        {badgeLabel && (
          <span
            className={`absolute top-3 right-3 rounded-full px-3.5 py-1 text-xs font-bold shadow-2xs ${badgeStyle}`}
          >
            {badgeLabel}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 px-4 pt-3.5 pb-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="truncate text-sm font-bold text-gray-dark-2">
            {item.name}
          </h3>

          {typeof item.rating === "number" && (
            <div className="flex shrink-0 items-center gap-1 text-xs font-medium text-gray-dark-2">
              <Star className="h-3.5 w-3.5 fill-amber text-amber" />
              <span>{item.rating.toFixed(1)}</span>
            </div>
          )}
        </div>

        {item.kind === "package" &&
        typeof item.maxGuests === "number" &&
        item.maxGuests > 0 ? (
          <div className="flex items-center gap-1.5 text-xs text-gray">
            <Users className="h-3.5 w-3.5 shrink-0 text-gray-light-1" />
            <span>حتى {item.maxGuests} شخص</span>
          </div>
        ) : (
          <div className="h-4" aria-hidden="true" />
        )}

        {visibleColors.length > 0 && (
          <div className="flex w-full justify-start">
            <div className="inline-flex items-center gap-2 rounded-full bg-gray-light-2/35 px-3 py-1.5">
              <div className="flex items-center gap-1.5">
                {visibleColors.map((hex, idx) => (
                  <span
                    key={`${item.id}-color-${idx}`}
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

        <div className="mt-auto pt-0.5 text-xs font-bold text-berry-dark-2">
          {formatPriceLabel(item.price)}
        </div>
      </div>
    </Link>
  );
}