"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowLeft, Check } from "lucide-react";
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
  if (!dateInput) return "";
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

  const currency = order.pricing?.currency || order.currency || "";
  const rawOrderNumber = order.orderNumber ?? String(order.id);
  const cleanNumber = String(rawOrderNumber).replace(/^#/, "");
  const totalItems = getOrderItemsCount(order);

  const eventDateText =
    order.eventDateLabel ||
    formatArabicEventDate(order.delivery?.deliveryAt || order.createdAt);

  const createdDateText = formatShortOrderDate(order.createdAt);

  const addressText =
    order.delivery?.address;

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
    <article className="mx-auto w-full max-w-[1312px] rounded-[24px] border border-gray-light-2 bg-background p-[24px] transition-colors hover:border-berry/40">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-base font-bold text-gray-dark-2 sm:text-lg">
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
          className="inline-flex h-[21px] w-[47px] shrink-0 items-center justify-center gap-1 opacity-100 text-gray-dark-1 transition-colors hover:text-berry"
        >
          <span
            dir="ltr"
            className="truncate font-sans text-[12px] font-light leading-none tracking-normal"
          >
            #{cleanNumber}
          </span>
          {copied ? (
            <Check className="h-[20px] w-[20px] shrink-0 text-success" />
          ) : (
            <Image
              src="/icons/copy.svg"
              alt=""
              width={20}
              height={20}
              unoptimized
              aria-hidden="true"
              className="h-[20px] w-[20px] shrink-0 object-contain"
            />
          )}
        </button>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center gap-x-6 gap-y-2 font-sans text-[16px] font-light leading-none tracking-normal text-gray-dark-1">
        <div className="inline-flex items-center gap-1.5">
          <Image
            src="/icons/date.svg"
            alt=""
            width={20}
            height={20}
            unoptimized
            aria-hidden="true"
            className="h-[20px] w-[20px] shrink-0 object-contain"
          />
          <span>تاريخ الطلب</span>
          <span dir="ltr" className="font-light text-gray-dark-2">
            {createdDateText}
          </span>
        </div>

        <div className="inline-flex items-center gap-1.5">
          <Image
            src="/icons/location-pin.svg"
            alt=""
            width={20}
            height={20}
            unoptimized
            aria-hidden="true"
            className="h-[20px] w-[20px] shrink-0 object-contain"
          />
          <span className="font-light text-gray-dark-2">{addressText}</span>
        </div>

        <div className="inline-flex items-center gap-1.5">
          <Image
            src="/icons/count.svg"
            alt=""
            width={20}
            height={20}
            unoptimized
            aria-hidden="true"
            className="h-[20px] w-[20px] shrink-0 object-contain"
          />
          <span className="font-light text-gray-dark-2">
            {totalItems} {totalItems === 1 ? "قطعة" : "قطع"}
          </span>
        </div>
      </div>

      {order.services && order.services.length > 0 ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {order.services.map((service, index) => {
            const label =
              typeof service === "string" ? service : service.name;
            return (
              <span
                key={`${label}-${index}`}
                className="rounded-full border border-gray-light-2 bg-surface-bg px-3 py-0.5 text-xs font-medium text-gray-dark-1"
              >
                {label}
              </span>
            );
          })}
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-light-2 pt-3.5">
        <p className="font-sans text-[20px] font-bold leading-none tracking-normal text-berry">
          <span>الإجمالي: </span>
          <span>{formatOrderMoney(order.totalAmount, currency)}</span>
        </p>

        <button
          type="button"
          onClick={() => onSelectOrder?.(order.id)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-berry transition-colors hover:text-primary-hover sm:text-sm"
        >
          <span>عرض التفاصيل</span>
          <ArrowLeft className="h-4 w-4" />
        </button>
      </div>
    </article>
  );
}