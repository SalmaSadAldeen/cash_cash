"use client";

import { useQuery } from "@tanstack/react-query";
import { getErrorMessage } from "@/shared";
import { getOrderDetails } from "../api/order-details-api";
import type { Order } from "@/features/orders/types/order";

export const ORDER_DETAILS_QUERY_KEY = "order-details";

export interface UseOrderDetailsResult {
  order: Order | undefined;
  isLoading: boolean;
  isError: boolean;
  errorMessage: string | null;
  refetch: () => Promise<unknown>;
}

export function useOrderDetails(
  orderId: number | string | null | undefined
): UseOrderDetailsResult {
  const normalizedId =
    orderId !== null && orderId !== undefined ? String(orderId).trim() : "";

  const query = useQuery<Order, unknown>({
    queryKey: [ORDER_DETAILS_QUERY_KEY, normalizedId],
    queryFn: () => getOrderDetails(normalizedId),
    enabled: Boolean(normalizedId),
    retry: false,
    staleTime: 30_000,
  });

  return {
    order: query.data,
    isLoading: Boolean(normalizedId) && query.isLoading,
    isError: query.isError,
    errorMessage: query.isError ? getErrorMessage(query.error) : null,
    refetch: query.refetch,
  };
}