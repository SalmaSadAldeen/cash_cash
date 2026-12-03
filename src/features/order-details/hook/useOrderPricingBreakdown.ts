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
  return "preparing";
}

function formatShortDate(rawDate?: string): string {
  if (!rawDate) return "18/03/2025";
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
    const lifecycleStatus = resolveOrderLifecycleStatus(order.status);

    const itemsRental = pricing.itemsRental ?? 0;
    const deliveryFee = pricing.deliveryFee ?? 0;
    const assemblyFee = pricing.assemblyFee ?? 0;
    const photographyFee = pricing.photographyFee ?? 0;
    const djFee = pricing.djFee ?? 0;

    const lines: OrderPricingLine[] = [
      {
        key: "itemsRental",
        label: "قيمة إيجار القطع",
        valueText: formatOrderMoney(itemsRental, currencyLabel),
      },
      {
        key: "deliveryFee",
        label: "أجور التوصيل",
        valueText: formatOrderMoney(deliveryFee, currencyLabel),
      },
      {
        key: "assemblyFee",
        label: "أجور التركيب",
        valueText: formatOrderMoney(assemblyFee, currencyLabel),
      },
      {
        key: "photographyFee",
        label: "أجور التصوير",
        valueText: formatOrderMoney(photographyFee, currencyLabel),
      },
      {
        key: "djFee",
        label: "أجور الديجيه",
        valueText: formatOrderMoney(djFee, currencyLabel),
      },
    ];

    const computedTotal =
      order.totalAmount > 0
        ? order.totalAmount
        : itemsRental + deliveryFee + assemblyFee + photographyFee + djFee;

    const paidAmount =
      typeof pricing.depositAmount === "number"
        ? pricing.depositAmount
        : Math.round(computedTotal * 0.5);

    const remainingAmount = Math.max(0, computedTotal - paidAmount);

    const returnDueAmount =
      typeof record.returnDueAmount === "number"
        ? record.returnDueAmount
        : remainingAmount;

    const refundAmount =
      typeof record.refundAmount === "number"
        ? record.refundAmount
        : paidAmount;

    const totalPaidAmount =
      typeof record.totalPaidAmount === "number"
        ? record.totalPaidAmount
        : paidAmount + returnDueAmount;

    const refundableDepositAmount =
      typeof record.refundableDepositAmount === "number"
        ? record.refundableDepositAmount
        : 130;

    const cancelledAtRaw =
      typeof record.cancelledAt === "string" ? record.cancelledAt : undefined;
    const cancelledAtText = formatShortDate(cancelledAtRaw);

    const rawPhone =
      typeof record.supportPhone === "string"
        ? record.supportPhone.replace(/[^\d]/g, "")
        : "";
    const whatsappHref = rawPhone ? `https://wa.me/${rawPhone}` : "#";

    return {
      lifecycleStatus,
      lines,
      totalFormatted: formatOrderMoney(computedTotal, currencyLabel),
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
    };
  }, [order, currencyLabel]);
}