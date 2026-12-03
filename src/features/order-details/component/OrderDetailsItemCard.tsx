"use client";

import { FileText } from "lucide-react";
import { formatOrderMoney } from "@/features/orders/hooks/order-helpers";
import type { OrderDetailsItemCardProps } from "../types/order-details.types";

export function OrderDetailsItemCard({
  item,
  currencyLabel,
}: OrderDetailsItemCardProps) {
  const isPackage =
    item.kind === "package" ||
    Boolean(item.assemblyGuideUrl) ||
    typeof item.personsCount === "number";

  const kindText = item.kindLabel || (isPackage ? "بكج" : "قطعة");

  const priceValue =
    typeof item.subtotal === "number" && item.subtotal > 0
      ? item.subtotal
      : item.unitPrice * (item.quantity || 1);

  const countLabel = isPackage ? "عدد الأشخاص" : "الكمية";
  const countValue = isPackage
    ? item.personsCount ?? item.quantity ?? 1
    : item.quantity ?? 1;

  const colorValue = item.color || "#5F123A";

  return (
    <article className="rounded-2xl border border-[var(--color-gray-light-2)] bg-[var(--color-background)] p-4 sm:p-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="flex items-start gap-3.5">
          <div className="h-20 w-16 shrink-0 overflow-hidden rounded-xl border border-[var(--color-gray-light-2)] bg-[var(--color-surface-bg)] sm:h-24 sm:w-20">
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

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-right font-sans text-[16px] font-bold leading-none text-[var(--color-gray-dark-2)]">
                {item.name}
              </h3>

              {isPackage ? (
                <span className="rounded-md bg-[var(--color-amber)] px-2.5 py-0.5 text-xs font-bold text-[var(--color-gray-dark-2)]">
                  {kindText}
                </span>
              ) : (
                <span className="rounded-md border border-[var(--color-amber)] bg-[var(--color-background)] px-2.5 py-0.5 text-xs font-semibold text-[var(--color-amber-dark-2)]">
                  {kindText}
                </span>
              )}
            </div>

            <p className="inline-flex min-h-[27px] min-w-[107px] items-center text-right font-sans text-[20px] font-bold leading-none text-[#5F123A]">
              {formatOrderMoney(priceValue, currencyLabel)}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-start gap-2 font-sans text-[16px] font-light leading-none text-[#6E6568] sm:items-end">
          <div className="inline-flex items-center gap-2">
            <span>اللون:</span>
            <span
              aria-hidden="true"
              style={{ backgroundColor: colorValue }}
              className="inline-block h-3.5 w-3.5 rounded-full border border-black/10"
            />
          </div>

          <div className="inline-flex items-center gap-1">
            <span>
              {countLabel}: {countValue}
            </span>
          </div>

          {isPackage && item.assemblyGuideUrl ? (
            <a
              href={item.assemblyGuideUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-1 inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-gray-light-2)] bg-[var(--color-background)] px-3 py-1.5 text-xs font-semibold text-[var(--color-gray-dark-2)] transition-colors hover:border-[var(--color-berry)] hover:text-[var(--color-berry)]"
            >
              <FileText className="h-3.5 w-3.5 text-[var(--color-berry)]" />
              <span>دليل التركيب</span>
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}