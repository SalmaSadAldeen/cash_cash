"use client";

import Link from "next/link";
import { formatOrderMoney } from "@/features/orders/hooks/order-helpers";
import type { OrderDetailsItemCardProps } from "../types/order-details.types";

export function OrderDetailsItemCard({
  item,
  currencyLabel,
}: OrderDetailsItemCardProps) {
  const priceValue =
    typeof item.subtotal === "number" ? item.subtotal : undefined;

  const rawProductId =
    "productId" in item && item.productId != null
      ? item.productId
      : item.id;
  const productHref =
    rawProductId != null && String(rawProductId).trim() !== ""
      ? `/product/${encodeURIComponent(String(rawProductId))}`
      : null;

  return (
    <article className="rounded-2xl border border-[var(--color-gray-light-2)] bg-[var(--color-background)] p-[32px]">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3.5">
          {productHref ? (
            <Link
              href={productHref}
              aria-label={`عرض تفاصيل ${item.name}`}
              className="h-[94px] w-[94px] shrink-0 overflow-hidden rounded-[16px] border border-[var(--color-gray-light-2)] bg-[var(--color-surface-bg)] transition hover:opacity-90"
            >
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs text-[var(--color-gray)]">
                  صورة
                </div>
              )}
            </Link>
          ) : (
            <div className="h-[94px] w-[94px] shrink-0 overflow-hidden rounded-[16px] border border-[var(--color-gray-light-2)] bg-[var(--color-surface-bg)]">
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs text-[var(--color-gray)]">
                  صورة
                </div>
              )}
            </div>
          )}

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              {productHref ? (
                <Link
                  href={productHref}
                  className="text-right font-sans text-[16px] font-bold leading-none text-[var(--color-gray-dark-2)] transition hover:text-[#5F123A] hover:underline"
                >
                  <h3>{item.name}</h3>
                </Link>
              ) : (
                <h3 className="text-right font-sans text-[16px] font-bold leading-none text-[var(--color-gray-dark-2)]">
                  {item.name}
                </h3>
              )}
            </div>

            <p className="inline-flex min-h-[27px] min-w-[107px] items-center pr-3 text-right font-sans text-[20px] font-bold leading-[100%] tracking-[0%] text-[#5F123A]">
              {typeof priceValue === "number"
                ? formatOrderMoney(priceValue, currencyLabel)
                : null}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-start gap-2 font-sans text-[16px] font-light leading-none text-[#6E6568] sm:items-end">
          {typeof item.quantity === "number" ? (
            <div className="inline-flex items-center gap-1">
              <span>الكمية {item.quantity}</span>
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}