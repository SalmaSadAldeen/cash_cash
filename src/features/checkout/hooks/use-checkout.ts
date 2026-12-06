"use client";

import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCartStore } from "@/features/cart/store/use-cart-store";
import { normalizeApiError } from "@/shared/lib/api-error";
import {
  checkoutApi,
  getCartApi,
  getCheckoutQuoteApi,
  updateCartServicesApi,
  verifyCheckoutPayment,
} from "../api/checkout-api";
import type {
  CheckoutRequest,
  CheckoutResponse,
  CheckoutQuote,
  CheckoutQuoteRequest,
  CheckoutPaymentVerification,
} from "../types/checkout.types";

function createIdempotencyKey(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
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
    minDate.getTime() - minDate.getTimezoneOffset() * 60_000,
  );
  const [year, month, day] = localDate.toISOString().slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
}

export interface CheckoutMutationInput {
  payload: CheckoutRequest;
  /** إذا كان الدفع من صفحة التفاصيل لمنتج واحد دون مسح سلة المستخدم */
  clearStoreCartAfterSuccess?: boolean;
}

export function useCheckout(isDirectBuy = false) {
  const queryClient = useQueryClient();
  const clearCartStore = useCartStore((s) => s.clearCart);
  const setServerCart = useCartStore((s) => s.setServerCart);

  const requestRef = React.useRef<{ body: string; key: string } | null>(null);
  const minimumDeliveryDate = React.useMemo(() => getMinimumDeliveryDate(), []);

  const cartQuery = useQuery({
    queryKey: ["cart"],
    enabled: !isDirectBuy,
    retry: false,
    queryFn: async ({ signal }) => {
      const serverData = await getCartApi(signal);
      setServerCart(serverData);
      return serverData;
    },
  });

  const mutation = useMutation<
    CheckoutResponse,
    unknown,
    CheckoutMutationInput
  >({
    mutationFn: async ({ payload }) => {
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
    onError: (error) => {
      // A rejected empty-cart checkout is safe to retry after syncing the item.
      if (normalizeApiError(error).code === "CART_EMPTY") {
        requestRef.current = null;
      }
    },
  });

  const paymentVerificationMutation = useMutation<
    CheckoutPaymentVerification,
    unknown,
    { orderId: number; paymentId: number; providerReference?: string }
  >({
    mutationFn: ({ orderId, paymentId, providerReference }) =>
      verifyCheckoutPayment(orderId, paymentId, providerReference),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["orders"] }),
        queryClient.invalidateQueries({ queryKey: ["cart"] }),
      ]);
    },
  });

  const resetIdempotencyKey = React.useCallback(() => {
    requestRef.current = null;
  }, []);

  return {
    cartQuery,
    mutation,
    paymentVerificationMutation,
    minimumDeliveryDate,
    resetIdempotencyKey,
  };
}

export function useCheckoutQuote(
  payload: CheckoutQuoteRequest,
  enabled = true,
  cartRevision = "",
) {
  return useQuery<CheckoutQuote>({
    queryKey: ["checkout", "quote", payload, cartRevision],
    queryFn: ({ signal }) => getCheckoutQuoteApi(payload, signal),
    enabled,
    retry: 1,
    staleTime: 15_000,
    gcTime: 5 * 60_000,
  });
}

export function useUpdateCartServices() {
  const queryClient = useQueryClient();

  return useMutation<void, unknown, CheckoutQuoteRequest>({
    mutationFn: (payload) => updateCartServicesApi(payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["checkout", "quote"] }),
        queryClient.invalidateQueries({ queryKey: ["cart"] }),
      ]);
    },
  });
}
