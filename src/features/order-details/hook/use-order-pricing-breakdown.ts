import { useMemo } from "react";
import { formatOrderMoney } from "@/features/orders/hooks/order-helpers";
import type { Order } from "@/features/orders/types/order";
import type {
  OrderLifecycleStatus,
  OrderPricingLine,
} from "../types/order-details.types";

export interface OrderPricingBreakdownResult {
  lifecycleStatus: OrderLifecycleStatus;
  lines: OrderPricingLine[];
  totalFormatted: string;
  refundableDepositFormatted: string;
  paidAmountFormatted: string;
  remainingAmountFormatted: string;
  returnDueFormatted: string;
  refundAmountFormatted: string;
  totalPaidFormatted: string;
  cancelledAtText: string;
  whatsappHref: string;
  paymentMethod: string;
  firstPaymentTransactionId: string;
  firstPaymentPaidAtText: string;
}

export function resolveOrderLifecycleStatus(
  rawStatus?: string
): OrderLifecycleStatus {
  const normalized = String(rawStatus ?? "")
    .trim()
    .toLowerCase();

  if (normalized === "cancelled" || normalized === "canceled") {
    return "cancelled";
  }
  if (normalized === "completed") {
    return "completed";
  }
  if (normalized === "delivered" || normalized === "out_for_delivery") {
    return "delivered";
  }
  if (
    normalized === "pending" ||
    normalized === "confirmed" ||
    normalized === "preparing" ||
    normalized === "shipped"
  ) {
    return "preparing";
  }
  return "unknown";
}

function formatShortDate(rawDate?: string): string {
  if (!rawDate) return "";
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) {
    return rawDate;
  }

  const day = String(parsed.getDate()).padStart(2, "0");
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const year = parsed.getFullYear();

  return `${day}/${month}/${year}`;
}

export function useOrderPricingBreakdown(
  order: Order,
  currencyLabel: string
): OrderPricingBreakdownResult {
  return useMemo(() => {
    const pricing = order.pricing ?? {};
    const record = order as unknown as Record<string, unknown>;
    const baseStatus = resolveOrderLifecycleStatus(order.status);
    const lifecycleStatus: OrderLifecycleStatus =
      baseStatus === "cancelled"
        ? "cancelled"
        : order.completedAt
          ? "completed"
          : baseStatus === "preparing" && order.receivedAt
            ? "delivered"
            : baseStatus;

    const itemsRental = pricing.itemsRental;

    const lines: OrderPricingLine[] = [];
    if (typeof itemsRental === "number") {
      lines.push({
        key: "itemsRental",
        label: "قيمة إيجار القطع",
        valueText: formatOrderMoney(itemsRental, currencyLabel),
      });
    }
    if (typeof order.servicesAmount === "number") {
      lines.push({
        key: "servicesAmount",
        label: "قيمة الخدمات",
        valueText: formatOrderMoney(order.servicesAmount, currencyLabel),
      });
    }
    if (Array.isArray(order.services)) {
      order.services.forEach((service, index) => {
        if (typeof service === "string") {
          if (service.trim()) {
            lines.push({
              key: `service-${index}`,
              label: service,
              valueText: "",
            });
          }
          return;
        }
        const amount =
          typeof service.amount === "number"
            ? service.amount
            : typeof service.amount === "string" && service.amount.trim()
              ? Number(service.amount)
              : undefined;
        lines.push({
          key: `service-${service.code || index}`,
          label: service.name,
          valueText:
            typeof amount === "number" && Number.isFinite(amount)
              ? formatOrderMoney(amount, currencyLabel)
              : "",
        });
      });
    }

    const computedTotal = order.totalAmount;

    const paidAmount =
      typeof pricing.depositAmount === "number"
        ? pricing.depositAmount
        : typeof record.paidAmount === "number"
          ? record.paidAmount
          : undefined;

    const remainingAmount =
      typeof record.remainingAmount === "number"
        ? record.remainingAmount
        : order.remainingAmount;

    const returnDueAmount =
      typeof record.returnDueAmount === "number"
        ? record.returnDueAmount
        : typeof remainingAmount === "number"
          ? remainingAmount
          : undefined;

    const refundAmount =
      typeof record.refundAmount === "number"
        ? record.refundAmount
        : typeof order.cancellation?.refundAmount === "string" ||
            typeof order.cancellation?.refundAmount === "number"
          ? Number(order.cancellation.refundAmount)
          : undefined;

    const totalPaidAmount =
      typeof record.totalPaidAmount === "number"
        ? record.totalPaidAmount
        : typeof computedTotal === "number"
          ? computedTotal
          : undefined;

    const refundableDepositAmount =
      typeof record.refundableDepositAmount === "number"
        ? record.refundableDepositAmount
        : undefined;

    const cancelledAtRaw =
      typeof record.cancelledAt === "string" ? record.cancelledAt : undefined;
    const cancelledAtText = formatShortDate(cancelledAtRaw);

    const rawPhone =
      typeof record.supportPhone === "string"
        ? record.supportPhone.replace(/[^\d]/g, "")
        : typeof order.supportPhone === "string"
          ? order.supportPhone.replace(/[^\d]/g, "")
          : "";
    const whatsappHref = rawPhone ? `https://wa.me/${rawPhone}` : "";
    const paymentMethod =
      typeof order.firstPayment?.method === "string"
        ? order.firstPayment.method
        : typeof order.paymentSummary?.method === "string"
          ? order.paymentSummary.method
          : "";
    const firstPaymentTransactionId =
      typeof order.firstPayment?.transactionId === "string"
        ? order.firstPayment.transactionId
        : "";
    const firstPaymentPaidAtText = formatShortDate(order.firstPayment?.paidAt);

    return {
      lifecycleStatus,
      lines,
      totalFormatted:
        typeof computedTotal === "number"
          ? formatOrderMoney(computedTotal, currencyLabel)
          : "",
      refundableDepositFormatted: formatOrderMoney(
        refundableDepositAmount,
        currencyLabel
      ),
      paidAmountFormatted: formatOrderMoney(paidAmount, currencyLabel),
      remainingAmountFormatted: formatOrderMoney(remainingAmount, currencyLabel),
      returnDueFormatted: formatOrderMoney(returnDueAmount, currencyLabel),
      refundAmountFormatted: formatOrderMoney(refundAmount, currencyLabel),
      totalPaidFormatted: formatOrderMoney(totalPaidAmount, currencyLabel),
      cancelledAtText,
      whatsappHref,
      paymentMethod,
      firstPaymentTransactionId,
      firstPaymentPaidAtText,
    };
  }, [order, currencyLabel]);
}
