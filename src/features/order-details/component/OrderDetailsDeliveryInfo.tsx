"use client";

import { MapPin } from "lucide-react";
import type { OrderDetailsDeliveryInfoProps } from "../types/order-details.types";

export function OrderDetailsDeliveryInfo({
  order,
}: OrderDetailsDeliveryInfoProps) {
  const fulfillmentTitle =
    order.fulfillmentLabel;

  const addressText =
    order.delivery?.address;

  return (
    <div className="border-b border-[var(--color-gray-light-2)] py-4">
      <div className="flex w-full items-start gap-[8px]">
        <MapPin className="h-4 w-4 shrink-0 text-[var(--color-gray-dark-2)]" />
        <div className="min-w-0">
          {fulfillmentTitle ? (
            <p className="font-sans text-sm font-bold text-[var(--color-gray-dark-2)]">
              {fulfillmentTitle}
            </p>
          ) : null}
          {addressText ? (
            <p
              className={`${fulfillmentTitle ? "mt-1.5" : ""} font-sans text-[16px] font-light leading-snug text-[var(--color-gray-dark-1)]`}
            >
              {addressText}
            </p>
          ) : null}
          {order.delivery?.notes ? (
            <p className="mt-1.5 font-sans text-xs font-light text-[var(--color-gray)]">
              ملاحظات: {order.delivery.notes}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}