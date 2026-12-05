import { apiClient } from "@/shared/lib/api-client";
import type { CartResponse } from "@/features/cart/types/cart";
import type {
  CheckoutRequest,
  CheckoutResponse,
  CheckoutResponseData,
} from "../types/checkout.types";

interface RawCartApiResponse {
  data?: CartResponse;
}

interface RawCheckoutApiResponse {
  data?: CheckoutResponseData;
  order?: CheckoutResponseData["order"];
  payment?: CheckoutResponseData["payment"];
}

export async function getCartApi(signal?: AbortSignal): Promise<CartResponse> {
  const { data } = await apiClient.get<CartResponse | RawCartApiResponse>(
    "/cart",
    { signal }
  );
  if (data && typeof data === "object" && "data" in data && data.data) {
    return data.data;
  }
  return data as CartResponse;
}

export async function checkoutApi(
  payload: CheckoutRequest,
  idempotencyKey: string
): Promise<CheckoutResponse> {
  const response = await apiClient.post<RawCheckoutApiResponse>(
    "/orders/checkout",
    payload,
    {
      headers: {
        "Idempotency-Key": idempotencyKey,
      },
    }
  );

  const raw = response.data;
  const normalizedData: CheckoutResponseData = raw.data ?? {
    order: raw.order as CheckoutResponseData["order"],
    payment: raw.payment as CheckoutResponseData["payment"],
  };

  const isIdempotentReplay = response.status === 200;
  const requiresPaymentRetry =
    response.status === 201 && normalizedData.payment?.provider === null;

  return {
    data: normalizedData,
    isIdempotentReplay,
    requiresPaymentRetry,
  };
}