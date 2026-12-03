// src/features/cancel-order/hooks/use-cancel-order.utils.ts
import type { Order } from "@/features/orders/types/order";

export interface CancelOrderFinancialSummary {
  isMoreThan24Hours: boolean;
  totalAmount: number;
  paidAmount: number;
  discountAmount: number;
  refundAmount: number;
  currencyLabel: string;
}

function parseAmount(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string") {
    const parsed = Number(value.replace(/[^\d.-]/g, ""));
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  return 0;
}

export function getCancelOrderFinancialSummary(
  order: Order,
): CancelOrderFinancialSummary {
  const totalAmount = Math.max(0, parseAmount(order.totalAmount));
  const depositAmount = Math.max(0, parseAmount(order.pricing?.depositAmount));

  const paidAmount =
    order.paymentSummary?.status === "paid"
      ? totalAmount
      : depositAmount > 0
        ? Math.min(totalAmount, depositAmount)
        : 0;

  const deliveryDateStr = order.delivery?.deliveryAt;
  let isMoreThan24Hours = true;

  if (deliveryDateStr) {
    const diffMs = new Date(deliveryDateStr).getTime() - Date.now();
    if (!Number.isNaN(diffMs)) {
      isMoreThan24Hours = diffMs > 24 * 60 * 60 * 1000;
    }
  }

  const discountAmount = isMoreThan24Hours
    ? 0
    : Number((totalAmount * 0.25).toFixed(2));

  const refundAmount = Math.max(
    0,
    Number(
      (isMoreThan24Hours
        ? paidAmount
        : Math.min(paidAmount, Math.max(0, totalAmount - discountAmount))
      ).toFixed(2),
    ),
  );

  const currencyLabel =
    order.currency && order.currency !== "SYP"
      ? order.currency
      : order.pricing?.currency || "ل.س.ج";

  return {
    isMoreThan24Hours,
    totalAmount,
    paidAmount,
    discountAmount,
    refundAmount,
    currencyLabel,
  };
}
