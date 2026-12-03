"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { OrderStatusBadge } from "@/shared/components/ui/order-status-badge";
import type { OrderDetailsHeaderProps } from "../types/order-details.types";

function formatDisplayDate(rawDate?: string): string | null {
  if (!rawDate) return null;
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) {
    return rawDate;
  }

  return new Intl.DateTimeFormat("ar", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsed);
}

function formatCreatedAtDate(rawDate?: string): string | null {
  if (!rawDate) return null;
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) {
    return rawDate;
  }

  const day = String(parsed.getDate()).padStart(2, "0");
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const year = parsed.getFullYear();

  return `${day}/${month}/${year}`;
}

export function OrderDetailsHeader({ order }: OrderDetailsHeaderProps) {
  const [copied, setCopied] = useState(false);

  const rawOrderRecord = order as unknown as Record<string, unknown>;
  const eventDateRaw =
    (typeof rawOrderRecord.eventDate === "string" &&
      rawOrderRecord.eventDate) ||
    (typeof rawOrderRecord.scheduledDate === "string" &&
      rawOrderRecord.scheduledDate) ||
    order.delivery?.deliveryAt ||
    order.createdAt;

  const eventDateText =
    order.eventDateLabel || formatDisplayDate(eventDateRaw) || "غير محدد";
  const createdAtText = formatCreatedAtDate(order.createdAt);
  const rawOrderNumber = order.orderNumber ?? `#${order.id}`;
  const cleanOrderNumber = String(rawOrderNumber).replace(/^#/, "");

  const handleCopyOrderNumber = async () => {
    try {
      await navigator.clipboard.writeText(cleanOrderNumber);
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
      }, 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="border-b border-[var(--color-gray-light-2)] pb-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-right font-[family-name:var(--font-cairo)] text-[12.5px] font-medium leading-[20.63px] text-[var(--color-gray-dark-2)] sm:text-xl sm:font-extrabold">
          {eventDateText}
        </span>

        <OrderStatusBadge status={order.status} />
      </div>

      <div className="mt-2.5 flex items-center gap-1.5 text-right font-sans text-[16px] font-light leading-none text-[var(--color-gray-dark-2)]">
        <span dir="ltr">#{cleanOrderNumber}</span>
        <button
          type="button"
          onClick={() => {
            void handleCopyOrderNumber();
          }}
          aria-label="نسخ رقم الحجز"
          title={copied ? "تم النسخ" : "نسخ رقم الحجز"}
          className="inline-flex items-center justify-center rounded text-[var(--color-gray-dark-1)] transition-colors hover:text-[var(--color-berry)]"
        >
          {copied ? (
            <Check className="h-[16.67px] w-[13.33px] stroke-[1.5] text-[var(--color-success)]" />
          ) : (
            <Copy className="h-[16.67px] w-[13.33px] stroke-[1.5]" />
          )}
        </button>
      </div>

      {createdAtText ? (
        <p className="mt-1 text-right font-[family-name:var(--font-cairo)] text-[12.5px] font-medium leading-[20.63px] text-[var(--color-gray-dark-1)]">
          طلب بتاريخ {createdAtText}
        </p>
      ) : null}
    </div>
  );
}