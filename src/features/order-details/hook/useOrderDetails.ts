"use client";

import { useQuery } from "@tanstack/react-query";
import { getErrorMessage } from "@/shared/lib/api-error";
import { getOrderDetails } from "../api/order-details-api";
import type { Order } from "@/features/orders/types/order";

export const ORDER_DETAILS_QUERY_KEY = "order-details";
const MOCK_ORDERS_STORAGE_KEY = "cash_cash_mock_orders_v1";

export interface UseOrderDetailsResult {
  order: Order | undefined;
  isLoading: boolean;
  isError: boolean;
  errorMessage: string | null;
  refetch: () => Promise<unknown>;
}

function findLocalCancelledOrder(orderId: string): Order | undefined {
  if (typeof window === "undefined") return undefined;

  try {
    const raw = window.localStorage.getItem(MOCK_ORDERS_STORAGE_KEY);
    if (!raw) return undefined;
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) return undefined;

    const matched = (list as Order[]).find(
      (item) => String(item.id) === orderId && item.status === "cancelled"
    );
    return matched ? { ...matched, status: "cancelled", canCancel: false } : undefined;
  } catch {
    return undefined;
  }
}

export function useOrderDetails(
  orderId: number | string | null | undefined
): UseOrderDetailsResult {
  const normalizedId =
    orderId !== null && orderId !== undefined ? String(orderId).trim() : "";

  const query = useQuery<Order, unknown>({
    queryKey: [ORDER_DETAILS_QUERY_KEY, normalizedId],
    queryFn: async () => {
      const localCancelled = findLocalCancelledOrder(normalizedId);
      if (localCancelled) {
        return localCancelled;
      }

      try {
        return await getOrderDetails(normalizedId);
      } catch (err) {
        const fallbackCancelled = findLocalCancelledOrder(normalizedId);
        if (fallbackCancelled) {
          return fallbackCancelled;
        }
        throw err;
      }
    },
    enabled: Boolean(normalizedId),
    staleTime: 30_000,
  });

  return {
    order: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    errorMessage: query.isError ? getErrorMessage(query.error) : null,
    refetch: query.refetch,
  };
}