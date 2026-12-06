"use client";

import type { OrderDetailsItemsListProps } from "../types/order-details.types";
import { OrderDetailsItemCard } from "./OrderDetailsItemCard";

export function OrderDetailsItemsList({
  items,
  currencyLabel,
}: OrderDetailsItemsListProps) {
  const totalCount = items.reduce(
    (sum, item) => sum + (item.quantity ?? 0),
    0
  );

  return (
    <section aria-label="محتويات الحجز" className="space-y-4">
      <h2 className="text-right text-base font-bold text-[var(--color-gray-dark-2)] sm:text-lg">
        محتويات الحجز ({totalCount})
      </h2>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-[var(--color-gray-light-2)] bg-[var(--color-background)] p-8 text-center text-sm text-[var(--color-gray-dark-1)]">
          لا توجد عناصر ضمن هذا الحجز.
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <OrderDetailsItemCard
              key={item.id}
              item={item}
              currencyLabel={currencyLabel}
            />
          ))}
        </div>
      )}
    </section>
  );
}