"use client";

import { useCallback, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getErrorMessage, usePagination } from "@/shared";
import {
  cancelOrderById,
  fetchOrders,
  type FetchOrdersParams,
} from "../api/orders-api";
import type { Order, OrderTabCounts, OrderTabKey } from "../types/order";
import { mapOrderStatusToTab } from "./order-helpers";

export const ORDERS_QUERY_KEY = ["orders"] as const;

const DEFAULT_ORDERS_QUERY_PARAMS: FetchOrdersParams = {
  page: 1,
  limit: 10,
};

const ITEMS_PER_PAGE = 3;

export interface UseOrdersResult {
  orders: Order[];
  filteredOrders: Order[];
  activeTab: OrderTabKey;
  setActiveTab: (tab: OrderTabKey) => void;
  counts: OrderTabCounts;
  isLoading: boolean;
  isRefetching: boolean;
  isCancellingId: number | null;
  error: string | null;
  refetch: () => Promise<unknown>;
  cancelOrder: (orderId: number) => Promise<boolean>;
  page: number;
  totalPages: number;
  totalOrdersCount: number;
  setPage: (page: number) => void;
  pages: Array<number | "ellipsis-left" | "ellipsis-right">;
  isFirstPage: boolean;
  isLastPage: boolean;
  previousPage: () => void;
  nextPage: () => void;
}

export function useOrders(
  initialTab: OrderTabKey = "current",
): UseOrdersResult {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTabState] = useState<OrderTabKey>(initialTab);
  const [page, setPageState] = useState(1);

  const ordersQuery = useQuery({
    queryKey: [
      ...ORDERS_QUERY_KEY,
      DEFAULT_ORDERS_QUERY_PARAMS.page,
      DEFAULT_ORDERS_QUERY_PARAMS.limit,
    ],
    queryFn: () => fetchOrders(DEFAULT_ORDERS_QUERY_PARAMS),
    retry: false,
  });

  const cancelMutation = useMutation({
    mutationFn: (orderId: number) => cancelOrderById(orderId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEY });
    },
  });

  const orders = useMemo<Order[]>(() => {
    return Array.isArray(ordersQuery.data?.data) ? ordersQuery.data.data : [];
  }, [ordersQuery.data]);

  const totalOrdersCount = orders.length;

  const counts = useMemo<OrderTabCounts>(() => {
    return orders.reduce<OrderTabCounts>(
      (acc, order) => {
        const tab = mapOrderStatusToTab(order.status);
        acc[tab] += 1;
        return acc;
      },
      { current: 0, completed: 0, cancelled: 0 },
    );
  }, [orders]);

  const tabOrders = useMemo<Order[]>(() => {
    return orders.filter(
      (order) => mapOrderStatusToTab(order.status) === activeTab,
    );
  }, [orders, activeTab]);

  const effectiveTotalPages = useMemo(
    () => Math.max(1, Math.ceil(tabOrders.length / ITEMS_PER_PAGE)),
    [tabOrders.length],
  );

  const handleSetActiveTab = useCallback((tab: OrderTabKey) => {
    setActiveTabState(tab);
    setPageState(1);
  }, []);

  const handlePageChange = useCallback(
    (nextPage: number) => {
      const clampedPage = Math.min(Math.max(1, nextPage), effectiveTotalPages);
      setPageState(clampedPage);
    },
    [effectiveTotalPages],
  );

  const pagination = usePagination({
    page,
    totalPages: effectiveTotalPages,
    onPageChange: handlePageChange,
  });

  const filteredOrders = useMemo<Order[]>(() => {
    const startIndex = (pagination.page - 1) * ITEMS_PER_PAGE;
    return tabOrders.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [tabOrders, pagination.page]);

  const cancelOrder = async (orderId: number): Promise<boolean> => {
    try {
      await cancelMutation.mutateAsync(orderId);
      return true;
    } catch {
      return false;
    }
  };

  const combinedError = ordersQuery.error
    ? getErrorMessage(ordersQuery.error)
    : cancelMutation.error
      ? getErrorMessage(cancelMutation.error)
      : null;

  return {
    orders,
    filteredOrders,
    activeTab,
    setActiveTab: handleSetActiveTab,
    counts,
    isLoading: ordersQuery.isLoading,
    isRefetching: ordersQuery.isRefetching,
    isCancellingId: cancelMutation.isPending
      ? (cancelMutation.variables ?? null)
      : null,
    error: combinedError,
    refetch: ordersQuery.refetch,
    cancelOrder,
    page: pagination.page,
    totalPages: pagination.totalPages,
    totalOrdersCount,
    setPage: handlePageChange,
    pages: pagination.pages,
    isFirstPage: pagination.isFirstPage,
    isLastPage: pagination.isLastPage,
    previousPage: pagination.previousPage,
    nextPage: pagination.nextPage,
  };
}
