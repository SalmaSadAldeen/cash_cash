import { fetchOrderById } from "@/features/orders/api/orders-api";
import type { Order } from "@/features/orders/types/order";

export async function getOrderDetails(
  orderId: number | string
): Promise<Order> {
  return fetchOrderById(orderId);
}
