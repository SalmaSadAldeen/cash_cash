import { apiClient } from "@/shared/lib/api-client";
import type { CartResponse } from "@/features/cart/types/cart";
import type { CheckoutRequest, CheckoutResponse } from "../types/checkout.types";

export async function getCartApi(signal?: AbortSignal): Promise<CartResponse> {
  const { data } = await apiClient.get<CartResponse>("/cart", { signal });
  return data;
}

export async function checkoutApi(
  payload: CheckoutRequest,
  idempotencyKey: string
): Promise<CheckoutResponse> {
  const { data } = await apiClient.post<CheckoutResponse>("/orders/checkout", payload, {
    headers: { "Idempotency-Key": idempotencyKey },
  });
  return data;
}
