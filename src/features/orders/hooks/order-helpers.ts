import type { Order, OrderStatus, OrderTabKey } from "../types/order";

export function mapOrderStatusToTab(status?: OrderStatus | string): OrderTabKey {
  if (status === "completed") {
    return "completed";
  }
  if (status === "cancelled") {
    return "cancelled";
  }
  return "current";
}
export function getOrderStatusLabel(status: OrderStatus | string): string {
  switch (status) {
    case "delivered":
      return "تم التسليم";
    case "completed":
      return "مكتمل";
    case "cancelled":
      return "ملغى";
    case "confirmed":
      return "مؤكد";
    case "shipped":
      return "قيد التوصيل";
    case "preparing":
    case "pending":
    default:
      return "قيد التجهيز";
  }
}

export function formatOrderMoney(
  amount: string | number | undefined,
  currencyLabel = ""
): string {
  if (amount === undefined) return "";
  const numeric = typeof amount === "number" ? amount : Number(amount);
  const formatted = Number.isFinite(numeric)
    ? numeric.toLocaleString("en-US", {
        minimumFractionDigits: numeric % 1 === 0 ? 0 : 2,
        maximumFractionDigits: 2,
      })
    : String(amount);

  return `${formatted} ${currencyLabel}`.trim();
}

export function getOrderItemsCount(order: Order): number {
  return order.items.reduce((sum, item) => sum + (item.quantity ?? 0), 0);
}