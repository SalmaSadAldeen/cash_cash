// src/features/cancel-order/api/cancel-order.api.ts
import { apiClient } from "@/shared/lib/api-client";
import { normalizeApiError } from "@/shared/lib/api-error";
import type { Order } from "@/features/orders/types/order";

function unwrapOrderPayload(payload: unknown): Order {
  if (
    payload &&
    typeof payload === "object" &&
    "data" in payload &&
    payload.data &&
    typeof payload.data === "object"
  ) {
    return payload.data as Order;
  }
  return payload as Order;
}

export async function cancelOrder(orderId: number | string): Promise<Order> {
  try {
    const response = await apiClient.delete<{ data?: Order } | Order>(
      `/orders/${orderId}`
    );
    const order = unwrapOrderPayload(response.data);

    return {
      ...order,
      status: order.status || "cancelled",
    };
  } catch (error) {
    throw normalizeApiError(error);
  }
}