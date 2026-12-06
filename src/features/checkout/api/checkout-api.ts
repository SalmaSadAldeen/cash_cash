import { apiClient } from "@/shared/lib/api-client";
import type { CartResponse } from "@/features/cart/types/cart";
import type {
  CheckoutRequest,
  CheckoutResponse,
  CheckoutResponseData,
  CheckoutQuote,
  CheckoutQuoteRequest,
  CheckoutPayment,
  CheckoutPaymentVerification,
} from "../types/checkout.types";

interface RawCartApiResponse {
  data?: CartResponse;
}

interface RawCheckoutApiResponse {
  data?: CheckoutResponseData | RawCheckoutApiResponse;
  order?: CheckoutResponseData["order"];
  payment?: CheckoutPayment | null;
}

type RawPaymentVerification =
  | CheckoutPayment
  | CheckoutPaymentVerification
  | { data?: CheckoutPayment | CheckoutPaymentVerification };

interface RawCheckoutQuoteResponse {
  data?: CheckoutQuote;
}

export async function getCartApi(signal?: AbortSignal): Promise<CartResponse> {
  const { data } = await apiClient.get<CartResponse | RawCartApiResponse>(
    "/cart",
    { signal },
  );
  if (data && typeof data === "object" && "data" in data && data.data) {
    return data.data;
  }
  return data as CartResponse;
}

export async function checkoutApi(
  payload: CheckoutRequest,
  idempotencyKey: string,
): Promise<CheckoutResponse> {
  const response = await apiClient.post<RawCheckoutApiResponse>(
    "/orders/checkout",
    payload,
    {
      headers: {
        "Idempotency-Key": idempotencyKey,
      },
    },
  );

  const raw = response.data.data ?? response.data;
  if (!raw.order || !Number.isSafeInteger(raw.order.id)) {
    throw new Error("Checkout response did not include an order.");
  }
  const rawTotal = raw.order.totalAmount;
  const order = {
    ...raw.order,
    status: typeof raw.order.status === "string" ? raw.order.status : "pending",
    totalAmount:
      typeof rawTotal === "string" || typeof rawTotal === "number"
        ? rawTotal
        : "0",
  };
  const rawPayment = raw.payment;
  const payment =
    rawPayment && Number.isSafeInteger(rawPayment.id)
      ? {
          ...rawPayment,
          status:
            typeof rawPayment.status === "string"
              ? rawPayment.status
              : "pending",
          method: rawPayment.method ?? payload.paymentMethod,
          provider: rawPayment.provider ?? null,
        }
      : null;
  const normalizedData: CheckoutResponseData = {
    order,
    payment,
  };

  const isIdempotentReplay =
    response.status === 200 ||
    String(response.headers?.["idempotent-replay"] ?? "") === "true" ||
    String(response.headers?.["Idempotent-Replay"] ?? "") === "true";
  const requiresPaymentRetry =
    response.status === 201 &&
    payload.paymentMethod === "CARD" &&
    !normalizedData.payment?.provider?.redirectUrl &&
    normalizedData.payment?.status !== "paid";

  return {
    data: normalizedData,
    isIdempotentReplay,
    requiresPaymentRetry,
  };
}

export async function verifyCheckoutPayment(
  orderId: number,
  paymentId: number,
): Promise<CheckoutPaymentVerification> {
  const { data: responseData } = await apiClient.post<RawPaymentVerification>(
    `/orders/${orderId}/payments/${paymentId}/verify`,
    {},
  );

  if (!responseData || typeof responseData !== "object") {
    throw new Error("Payment verification returned no data.");
  }
  const raw = "data" in responseData ? responseData.data : responseData;
  if (!raw || typeof raw !== "object") {
    throw new Error("Payment verification returned no data.");
  }

  const verification =
    "payment" in raw
      ? (raw as CheckoutPaymentVerification)
      : { payment: raw as CheckoutPayment };

  return {
    ...verification,
    payment: {
      ...verification.payment,
      status:
        typeof verification.payment.status === "string"
          ? verification.payment.status
          : "pending",
      provider: verification.payment.provider ?? null,
    },
  };
}

export async function updateCartServicesApi(
  payload: CheckoutQuoteRequest,
  signal?: AbortSignal,
): Promise<void> {
  await apiClient.put("/cart/services", payload, { signal });
}

export async function getCheckoutQuoteApi(
  payload: CheckoutQuoteRequest,
  signal?: AbortSignal,
): Promise<CheckoutQuote> {
  const { data } = await apiClient.post<
    CheckoutQuote | RawCheckoutQuoteResponse
  >("/orders/checkout/quote", payload, { signal });

  return ("data" in data ? data.data : data) as CheckoutQuote;
}
