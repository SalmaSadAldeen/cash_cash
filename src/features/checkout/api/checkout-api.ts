import { apiClient } from "@/shared/lib/api-client";
import type { CartResponse } from "@/features/cart/types/cart";
import type {
  CheckoutRequest,
  CheckoutResponse,
  CheckoutResponseData,
  CheckoutQuote,
  CheckoutQuoteRequest,
} from "../types/checkout.types";

interface RawCartApiResponse {
  data?: CartResponse;
}

interface RawCheckoutApiResponse {
  data?: CheckoutResponseData;
  order?: CheckoutResponseData["order"];
  payment?: CheckoutResponseData["payment"];
}

interface RawCheckoutQuoteResponse {
  data?: CheckoutQuote;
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

  const isIdempotentReplay =
    response.status === 200 ||
    String(response.headers?.["idempotent-replay"] ?? "") === "true" ||
    String(response.headers?.["Idempotent-Replay"] ?? "") === "true";
  const requiresPaymentRetry =
    response.status === 201 && normalizedData.payment?.provider === null;

  return {
    data: normalizedData,
    isIdempotentReplay,
    requiresPaymentRetry,
  };
}

export async function updateCartServicesApi(
  payload: CheckoutQuoteRequest,
  signal?: AbortSignal
): Promise<void> {
  await apiClient.put("/cart/services", payload, { signal });
}

export async function getCheckoutQuoteApi(
  payload: CheckoutQuoteRequest,
  signal?: AbortSignal
): Promise<CheckoutQuote> {
  const { data } = await apiClient.post<CheckoutQuote | RawCheckoutQuoteResponse>(
    "/orders/checkout/quote",
    payload,
    { signal }
  );

  return ("data" in data ? data.data : data) as CheckoutQuote;
}