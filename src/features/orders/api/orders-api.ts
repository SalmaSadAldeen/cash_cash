import { apiClient } from "@/shared/lib/api-client";
import type { Order, OrderStatus, OrdersListResponse } from "../types/order";

export interface FetchOrdersParams {
  status?: OrderStatus;
  page?: number;
  limit?: number;
  sort?: "createdAt" | "totalAmount";
  order?: "asc" | "desc";
}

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

export async function fetchOrders(
  params: FetchOrdersParams = {}
): Promise<OrdersListResponse> {
  const response = await apiClient.get<OrdersListResponse>("/orders", {
    params,
  });
  return response.data;
}

export async function fetchOrderById(orderId: number | string): Promise<Order> {
  const response = await apiClient.get<{ data?: Order } | Order>(
    `/orders/${orderId}`
  );
  return unwrapOrderPayload(response.data);
}

export async function cancelOrderById(
  orderId: number | string
): Promise<Partial<Order>> {
  const response = await apiClient.patch<
    { data?: Partial<Order> } | Partial<Order>
  >(`/orders/${orderId}/cancel`);

  const payload = response.data;

  if (
    payload &&
    typeof payload === "object" &&
    "data" in payload &&
    payload.data &&
    typeof payload.data === "object"
  ) {
    return payload.data as Partial<Order>;
  }

  return (payload as Partial<Order>) ?? {
    id: Number(orderId),
    status: "cancelled",
    canCancel: false,
  };
}