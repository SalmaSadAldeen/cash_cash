"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getErrorMessage } from "@/shared/lib/api-error";
import {
  cancelOrderById,
  fetchOrders,
  type FetchOrdersParams,
} from "../api/orders-api";
import type {
  Order,
  OrderTabCounts,
  OrderTabKey,
  OrdersListResponse,
} from "../types/order";
import { mapOrderStatusToTab } from "./order-helpers";

export const ORDERS_QUERY_KEY = ["orders"] as const;
const MOCK_ORDERS_STORAGE_KEY = "cash_cash_mock_orders_v1";

export function writeMockOrdersToStorage(orders: Order[]): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(MOCK_ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // تجاهل أخطاء التخزين المحلي
  }
}

const DEFAULT_ORDERS_QUERY_PARAMS: FetchOrdersParams = {
  limit: 10,
};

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
}

export function useOrders(initialTab: OrderTabKey = "current"): UseOrdersResult {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<OrderTabKey>(initialTab);

  const ordersQuery = useQuery({
    queryKey: ORDERS_QUERY_KEY,
    queryFn: () => fetchOrders(DEFAULT_ORDERS_QUERY_PARAMS),
  });

  const cancelMutation = useMutation({
    mutationFn: (orderId: number) => cancelOrderById(orderId),
    onSuccess: (updatedOrder, orderId) => {
      queryClient.setQueryData<OrdersListResponse>(
        ORDERS_QUERY_KEY,
        (old) => {
          if (!old || !Array.isArray(old.data)) {
            return old;
          }

          return {
            ...old,
            data: old.data.map((item) =>
              item.id === orderId
                ? {
                    ...item,
                    ...updatedOrder,
                    status: updatedOrder.status ?? "cancelled",
                    canCancel: false,
                  }
                : item
            ),
          };
        }
      );

      void queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEY });
    },
  });

  const orders = useMemo<Order[]>(() => {
    return Array.isArray(ordersQuery.data?.data) ? ordersQuery.data.data : [];
  }, [ordersQuery.data]);

  const counts = useMemo<OrderTabCounts>(() => {
    return orders.reduce<OrderTabCounts>(
      (acc, order) => {
        const tab = mapOrderStatusToTab(order.status);
        acc[tab] += 1;
        return acc;
      },
      { current: 0, completed: 0, cancelled: 0 }
    );
  }, [orders]);

  const filteredOrders = useMemo<Order[]>(() => {
    return orders.filter(
      (order) => mapOrderStatusToTab(order.status) === activeTab
    );
  }, [orders, activeTab]);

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
    setActiveTab,
    counts,
    isLoading: ordersQuery.isLoading,
    isRefetching: ordersQuery.isRefetching,
    isCancellingId: cancelMutation.isPending
      ? (cancelMutation.variables ?? null)
      : null,
    error: combinedError,
    refetch: ordersQuery.refetch,
    cancelOrder,
  };
}