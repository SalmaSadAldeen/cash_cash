import { apiClient } from "@/shared/lib/api-client";
import { normalizeApiError } from "@/shared/lib/api-error";
import type { Order } from "@/features/orders/types/order";

export interface CancellationQuoteData {
  orderId?: number | string;
  deliveryAt?: string;
  serverTime?: string;
  hoursUntilDelivery?: number;
  currency?: string;
  totalAmount?: string | number;
  paidAmount?: string | number;
  deductionRate?: number;
  deductionAmount?: string | number;
  refundAmount?: string | number;
  policyCode?: string;
  refundStatus?: string;
  canCancel?: boolean;
  reason?: string | null;
}

function unwrapPayload<T>(payload: unknown): T {
  if (
    payload &&
    typeof payload === "object" &&
    "data" in payload &&
    (payload as { data?: unknown }).data &&
    typeof (payload as { data?: unknown }).data === "object"
  ) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

export async function fetchCancellationQuote(
  orderId: number | string
): Promise<CancellationQuoteData> {
  try {
    const response = await apiClient.get<
      { data?: CancellationQuoteData } | CancellationQuoteData
    >(`/orders/${orderId}/cancellation-quote`);
    return unwrapPayload<CancellationQuoteData>(response.data);
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function cancelOrder(orderId: number | string): Promise<Order> {
  try {
    const response = await apiClient.delete<{ data?: Order } | Order>(
      `/orders/${orderId}`
    );
    const order = unwrapPayload<Order>(response.data);

    return {
      ...order,
      status: order.status || "cancelled",
    };
  } catch (error) {
    throw normalizeApiError(error);
  }
}