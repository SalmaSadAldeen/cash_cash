"use client";

import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AppButton } from "@/shared/components/ui/app-button";
import { CancelOrderModal } from "@/features/cancel-order/components/CancelOrderModal";
import type { CancelOrderRefundSummaryData } from "@/features/cancel-order/components/CancelRefundSummaryCard";
import { ORDERS_QUERY_KEY } from "@/features/orders/hooks/use-orders";
import type { Order } from "@/features/orders/types/order";
import {
  ORDER_DETAILS_QUERY_KEY,
  useOrderDetails,
} from "../hooks/use-order-details";

import type { OrderDetailsProps } from "../types/order-details.types";
import { OrderDetailsDeliveryInfo } from "./OrderDetailsDeliveryInfo";
import { OrderDetailsHeader } from "./OrderDetailsHeader";
import { OrderDetailsItemsList } from "./OrderDetailsItemsList";
import { OrderDetailsPricingSummary } from "./OrderDetailsPricingSummary";
import { OrderDetailsSkeleton } from "./OrderDetailsSkeleton";

const ORDER_DETAILS_PAGE_BG_CLASS =
  "checkout-page-bg relative min-h-[70vh] overflow-hidden bg-[#F6EBE5] px-4 py-8 sm:px-6 sm:py-12 lg:px-[60px]";

function CheckoutStyleBackgroundLayer() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 bg-[url('/images/checkout-bg.png')] bg-cover bg-center bg-no-repeat opacity-10"
    />
  );
}

export function OrderDetailsView({ orderId }: OrderDetailsProps) {
  const queryClient = useQueryClient();
  const { order, isLoading, isError, errorMessage, refetch } =
    useOrderDetails(orderId);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);

  const refundSummary = useMemo<
    CancelOrderRefundSummaryData | undefined
  >(() => {
    if (!order) return undefined;

    const currency = order.pricing?.currency || order.currency;
    const totalAmount = order.totalAmount;
    const paidAmount =
      typeof order.pricing?.depositAmount === "number"
        ? order.pricing.depositAmount
        : order.paidAmount;
    const discountAmount = order.cancellation?.deductionAmount;
    const refundAmount = order.cancellation?.refundAmount;

    return {
      totalAmount,
      paidAmount,
      discountAmount,
      refundAmount,
      isMoreThan24Hours: undefined,
      currency,
    };
  }, [order]);

  const handleOrderCancelled = (cancelledOrder: Order) => {
    const normalizedId = String(orderId).trim();
    const updatedOrder: Order = {
      ...cancelledOrder,
      status: "cancelled",
      canCancel: false,
    };

    queryClient.setQueryData<Order>(
      [ORDER_DETAILS_QUERY_KEY, normalizedId],
      (prev) => {
        const previousItems = prev?.items ?? [];
        const mergedItems =
          Array.isArray(updatedOrder.items) && updatedOrder.items.length > 0
            ? updatedOrder.items.map((nextItem, index) => {
                const prevItem =
                  previousItems.find((i) => i.id === nextItem.id) ??
                  previousItems[index];
                return {
                  ...prevItem,
                  ...nextItem,
                  imageUrl:
                    nextItem.imageUrl ||
                    prevItem?.imageUrl ||
                    prevItem?.image,
                };
              })
            : previousItems;

        return {
          ...(prev ?? updatedOrder),
          ...updatedOrder,
          items: mergedItems,
        };
      },
    );

    queryClient.setQueryData<{ data?: Order[] } | undefined>(
      ORDERS_QUERY_KEY,
      (old) => {
        if (!old || !Array.isArray(old.data)) return old;

        const nextData = old.data.map((item) =>
          String(item.id) === String(updatedOrder.id) ||
          String(item.id) === normalizedId
            ? { ...item, ...updatedOrder }
            : item,
        );

        return { ...old, data: nextData };
      },
    );
  };

  if (isLoading) {
    return (
      <div dir="rtl" className={ORDER_DETAILS_PAGE_BG_CLASS}>
        <CheckoutStyleBackgroundLayer />
        <div className="relative z-10 w-full">
          <OrderDetailsSkeleton />
        </div>
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div dir="rtl" className={ORDER_DETAILS_PAGE_BG_CLASS}>
        <CheckoutStyleBackgroundLayer />
        <section
          aria-label="تعذر تحميل الحجز"
          className="relative z-10 mx-auto w-full max-w-xl rounded-2xl border border-[var(--color-gray-light-2)] bg-[var(--color-background)] p-6 text-center"
        >
          <h1 className="text-base font-bold text-[var(--color-gray-dark-2)]">
            تعذر عرض تفاصيل الحجز
          </h1>
          <p className="mt-2 text-sm text-[var(--color-danger)]">
            {errorMessage || "حدث خطأ أثناء تحميل بيانات الحجز."}
          </p>
          <div className="mt-5">
            <AppButton
              variant="outline"
              onClick={() => {
                void refetch();
              }}
            >
              إعادة المحاولة
            </AppButton>
          </div>
        </section>
      </div>
    );
  }

  const currencyLabel = order.pricing?.currency || order.currency || "";

  return (
    <div dir="rtl" className={ORDER_DETAILS_PAGE_BG_CLASS}>
      <CheckoutStyleBackgroundLayer />

      <div className="relative z-10 w-full space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-sans text-[32px] font-bold leading-none text-[#5F123A]">
            تفاصيل الحجز
          </h1>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="space-y-4 lg:col-span-5">
            <div className="checkout-summary-card rounded-2xl border border-[var(--color-gray-light-2)] bg-[var(--color-background)] p-[32px]">
              <OrderDetailsHeader order={order} />
              <OrderDetailsDeliveryInfo order={order} />
              <OrderDetailsPricingSummary
                order={order}
                currencyLabel={currencyLabel}
                onCancelOrder={() => {
                  setIsCancelModalOpen(true);
                }}
              />
            </div>
          </div>

          <div className="lg:col-span-7">
            <OrderDetailsItemsList
              items={order.items ?? []}
              currencyLabel={currencyLabel}
            />
          </div>
        </div>
      </div>

      <CancelOrderModal
        open={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        order={order}
        refundSummary={refundSummary}
        onCancelled={handleOrderCancelled}
      />
    </div>
  );
}
