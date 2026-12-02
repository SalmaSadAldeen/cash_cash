import type { Order, OrderStatus, OrderTabKey } from "../types/order";

export function mapOrderStatusToTab(status: OrderStatus): OrderTabKey {
  if (status === "delivered") {
    return "completed";
  }
  if (status === "cancelled") {
    return "cancelled";
  }
  return "current";
}

export function getOrderStatusLabel(status: OrderStatus): string {
  switch (status) {
    case "delivered":
      return "تم التسليم";
    case "cancelled":
      return "ملغى";
    case "confirmed":
      return "مؤكد";
    case "out_for_delivery":
      return "قيد التوصيل";
    case "preparing":
    case "pending":
    default:
      return "قيد التجهيز";
  }
}

export function formatOrderMoney(
  amount: string | number,
  currencyLabel = "ل.س.ج"
): string {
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
  if (typeof order.itemsCount === "number") {
    return order.itemsCount;
  }
  return order.items.reduce((sum, item) => sum + item.quantity, 0);
}