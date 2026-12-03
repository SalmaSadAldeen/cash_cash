"use client";

import { MapPin } from "lucide-react";
import type { OrderDetailsDeliveryInfoProps } from "../types/order-details.types";

export function OrderDetailsDeliveryInfo({
  order,
}: OrderDetailsDeliveryInfoProps) {
  const isPickup = order.fulfillmentKind === "pickup";
  const fulfillmentTitle =
    order.fulfillmentLabel ||
    (isPickup ? "استلام من المركز" : "توصيل لموقع الحفل");

  const addressText =
    order.delivery?.address ||
    (isPickup ? "فرع كشكش الرئيسي" : "عنوان التسليم غير محدد");

  return (
    <div className="border-b border-[var(--color-gray-light-2)] py-4">
      <div className="flex min-h-[21px] w-full max-w-[151px] items-center gap-[8px] font-sans text-sm font-bold text-[var(--color-gray-dark-2)]">
        <MapPin className="h-4 w-4 shrink-0 text-[var(--color-gray-dark-2)]" />
        <span className="truncate">{fulfillmentTitle}</span>
      </div>

      <p className="mt-1.5 pr-6 font-sans text-[16px] font-light leading-snug text-[var(--color-gray-dark-1)]">
        {addressText}
      </p>

      {order.delivery?.notes ? (
        <p className="mt-1.5 pr-6 font-sans text-xs font-light text-[var(--color-gray)]">
          ملاحظات: {order.delivery.notes}
        </p>
      ) : null}
    </div>
  );
}