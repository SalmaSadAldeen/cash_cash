"use client";

import { useState } from "react";
import {
  ArrowLeft,
  Box,
  Calendar,
  Check,
  Copy,
  MapPin,
} from "lucide-react";
import {
  formatOrderMoney,
  getOrderItemsCount,
} from "../hooks/order-helpers";
import type { Order } from "../types/order";
import { OrderStatusBadge } from "@/shared/components/ui/order-status-badge";
export interface OrderCardProps {
  order: Order;
  isCancelling?: boolean;
  onSelectOrder?: (orderId: number) => void;
  onCancelOrder?: (orderId: number) => void;
}

function formatArabicEventDate(dateInput?: string): string {
  if (!dateInput) return "غير محدد";
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return dateInput;
  return parsed.toLocaleDateString("ar-SY", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formatShortOrderDate(dateInput?: string): string {
  if (!dateInput) return "—";
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return dateInput;
  return parsed.toLocaleDateString("en-GB");
}

export function OrderCard({
  order,
  onSelectOrder,
}: OrderCardProps) {
  const [copied, setCopied] = useState(false);

  const currency = order.pricing?.currency || order.currency || "ل.س.ج";
  const rawOrderNumber = order.orderNumber ?? `#${order.id}`;
  const cleanNumber = String(rawOrderNumber).replace(/^#/, "");
  const totalItems = getOrderItemsCount(order);

  const eventDateText =
    order.eventDateLabel ||
    formatArabicEventDate(order.delivery?.deliveryAt || order.createdAt);

  const createdDateText = formatShortOrderDate(order.createdAt);

  const addressText =
    order.delivery?.address ||
    (order.fulfillmentKind === "pickup" ? "استلام من المركز" : "غير محدد");

  const handleCopyOrderNumber = async () => {
    try {
      await navigator.clipboard.writeText(cleanNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <article className="rounded-2xl border border-[var(--color-gray-light-2)] bg-[var(--color-background)] p-5 transition-colors hover:border-[var(--color-berry)]/40 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-base font-bold text-[var(--color-gray-dark-2)] sm:text-lg">
            {eventDateText}
          </h2>
          <OrderStatusBadge status={order.status} />
        </div>

        <button
          type="button"
          onClick={() => {
            void handleCopyOrderNumber();
          }}
          title="نسخ رقم الحجز"
          aria-label={`نسخ رقم الحجز ${cleanNumber}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-gray-dark-1)] transition-colors hover:text-[var(--color-berry)]"
        >
          <span dir="ltr">#{cleanNumber}</span>
          {copied ? (
            <Check className="h-4 w-4 text-[var(--color-success)]" />
          ) : (
            <Copy className="h-4 w-4 text-[var(--color-gray)]" />
          )}
        </button>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[var(--color-gray-dark-1)] sm:text-sm">
        <div className="inline-flex items-center gap-1.5">
          <Calendar className="h-4 w-4 shrink-0 text-[var(--color-gray)]" />
          <span>تاريخ الطلب</span>
          <span dir="ltr" className="font-medium text-[var(--color-gray-dark-2)]">
            {createdDateText}
          </span>
        </div>

        <div className="inline-flex items-center gap-1.5">
          <MapPin className="h-4 w-4 shrink-0 text-[var(--color-gray)]" />
          <span className="text-[var(--color-gray-dark-2)]">{addressText}</span>
        </div>

        <div className="inline-flex items-center gap-1.5">
          <Box className="h-4 w-4 shrink-0 text-[var(--color-gray)]" />
          <span className="font-medium text-[var(--color-gray-dark-2)]">
            {totalItems} {totalItems === 1 ? "قطعة" : "قطع"}
          </span>
        </div>
      </div>

      {order.services && order.services.length > 0 ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {order.services.map((service) => (
            <span
              key={service}
              className="rounded-full border border-[var(--color-gray-light-2)] bg-[var(--color-surface-bg)] px-3 py-0.5 text-xs font-medium text-[var(--color-gray-dark-1)]"
            >
              {service}
            </span>
          ))}
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-gray-light-2)] pt-3.5">
        <p className="text-sm font-bold text-[var(--color-berry)] sm:text-base">
          <span>الإجمالي: </span>
          <span>{formatOrderMoney(order.totalAmount, currency)}</span>
        </p>

        <button
          type="button"
          onClick={() => onSelectOrder?.(order.id)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-berry)] transition-colors hover:text-[var(--color-primary-hover)] sm:text-sm"
        >
          <span>عرض التفاصيل</span>
          <ArrowLeft className="h-4 w-4" />
        </button>
      </div>
    </article>
  );
}