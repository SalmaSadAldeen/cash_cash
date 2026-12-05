"use client";

import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCartStore } from "@/features/cart/store/use-cart-store";
import { normalizeApiError } from "@/shared/lib/api-error";
import { checkoutApi, getCartApi } from "../api/checkout-api";
import { createMockCheckoutResponse, mockCart } from "../api/mock-checkout";
import type { CheckoutRequest, CheckoutResponse } from "../types/checkout.types";

function createIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes]
    .map((value) => value.toString(16).padStart(2, "0"))
    .join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function getMinimumDeliveryDate(): string {
  const minDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const isAfterNoon =
    minDate.getHours() > 12 ||
    (minDate.getHours() === 12 &&
      (minDate.getMinutes() > 0 ||
        minDate.getSeconds() > 0 ||
        minDate.getMilliseconds() > 0));
  if (isAfterNoon) minDate.setDate(minDate.getDate() + 1);
  const localDate = new Date(
    minDate.getTime() - minDate.getTimezoneOffset() * 60_000
  );
  const [year, month, day] = localDate.toISOString().slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
}

export interface CheckoutMutationInput {
  payload: CheckoutRequest;
  previewTotal: number;
  /** إذا كان الدفع من صفحة التفاصيل لمنتج واحد دون مسح سلة المستخدم */
  clearStoreCartAfterSuccess?: boolean;
}

export function useCheckout() {
  const queryClient = useQueryClient();
  const clearCartStore = useCartStore((s) => s.clearCart);
  const setServerCart = useCartStore((s) => s.setServerCart);

  const requestRef = React.useRef<{ body: string; key: string } | null>(null);
  const minimumDeliveryDate = React.useMemo(() => getMinimumDeliveryDate(), []);

  const mockMode = process.env.NEXT_PUBLIC_CHECKOUT_MOCK_MODE === "true";

  const cartQuery = useQuery({
    queryKey: ["cart"],
    retry: false,
    queryFn: async ({ signal }) => {
      if (mockMode) return mockCart;
      try {
        const serverData = await getCartApi(signal);
        setServerCart(serverData);
        return serverData;
      } catch (error) {
        const apiError = normalizeApiError(error);
        if (
          apiError.code === "NETWORK_ERROR" ||
          apiError.status === 404 ||
          apiError.status >= 500
        ) {
          return mockCart;
        }
        throw error;
      }
    },
  });

  const isPreviewCart =
    cartQuery.data !== undefined &&
    "previewOnly" in cartQuery.data &&
    Boolean(cartQuery.data.previewOnly);

  const mutation = useMutation<CheckoutResponse, unknown, CheckoutMutationInput>({
    mutationFn: async ({ payload, previewTotal }) => {
      if (isPreviewCart || mockMode) {
        return createMockCheckoutResponse(payload, previewTotal);
      }

      const body = JSON.stringify(payload);
      if (!requestRef.current || requestRef.current.body !== body) {
        requestRef.current = { body, key: createIdempotencyKey() };
      }

      return checkoutApi(payload, requestRef.current.key);
    },
    onSuccess: async (_data, variables) => {
      requestRef.current = null;

      const shouldClearCart = variables.clearStoreCartAfterSuccess ?? true;
      if (shouldClearCart) {
        clearCartStore();
        queryClient.setQueryData(["cart"], null);
      }

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["cart"] }),
        queryClient.invalidateQueries({ queryKey: ["orders"] }),
      ]);
    },
  });

  const resetIdempotencyKey = React.useCallback(() => {
    requestRef.current = null;
  }, []);

  return {
    cartQuery,
    mutation,
    minimumDeliveryDate,
    mockMode,
    resetIdempotencyKey,
  };
}