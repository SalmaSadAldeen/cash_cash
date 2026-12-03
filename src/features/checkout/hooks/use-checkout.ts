"use client";

import * as React from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { normalizeApiError } from "@/shared/lib/api-error";
import { checkoutApi, getCartApi } from "../api/checkout-api";
import { createMockCheckoutResponse, mockCart } from "../api/mock-checkout";
import type { CheckoutRequest } from "../types/checkout.types";

function createIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((value) => value.toString(16).padStart(2, "0")).join("");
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

export function useCheckout() {
  const requestRef = React.useRef<{ body: string; key: string } | null>(null);
  const minimumDeliveryDate = React.useMemo(() => getMinimumDeliveryDate(), []);

  const mockMode = process.env.NEXT_PUBLIC_CHECKOUT_MOCK_MODE === "true";
  const cartQuery = useQuery({
    queryKey: ["cart"],
    retry: false,
    queryFn: async ({ signal }) => {
      if (mockMode) return mockCart;
      try {
        return await getCartApi(signal);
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
    cartQuery.data.previewOnly;

  const mutation = useMutation({
    mutationFn: async ({
      payload,
      previewTotal,
    }: {
      payload: CheckoutRequest;
      previewTotal: number;
    }) => {
      if (isPreviewCart || mockMode) {
        return createMockCheckoutResponse(payload, previewTotal);
      }
      // Reuse the key when the exact request is retried after a transient failure.
      const body = JSON.stringify(payload);
      if (!requestRef.current || requestRef.current.body !== body) {
        requestRef.current = { body, key: createIdempotencyKey() };
      }
      const key = requestRef.current.key;
      return checkoutApi(payload, key);
    },
    onSuccess: () => {
      requestRef.current = null;
    },
  });

  return { cartQuery, mutation, minimumDeliveryDate, mockMode };
}