"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getErrorMessage } from "@/shared/lib/api-error";
import { cancelOrderById, fetchOrders } from "../api/orders-api";
import type { Order, OrderTabCounts, OrderTabKey } from "../types/order";
import { mapOrderStatusToTab } from "./order-helpers";

export const ORDERS_QUERY_KEY = ["orders"] as const;
const MOCK_ORDERS_STORAGE_KEY = "cash_cash_mock_orders_v1";

// اجعليه false فور تشغيل الباك إند الحقيقي
const USE_MOCK_ORDERS = true;

const INITIAL_MOCK_ORDERS: Order[] = [
  {
    id: 101,
    orderNumber: "#ORD-101",
    status: "pending",
    totalAmount: 1450000,
    currency: "ل.س.ج",
    createdAt: "2026-12-01T14:30:00.000Z",
    fulfillmentKind: "delivery",
    fulfillmentLabel: "توصيل للعنوان",
    canCancel: true,
    delivery: {
      address: "دمشق - المزة - فيلات غربية",
      deliveryAt: "2026-12-05T18:00:00.000Z",
      notes: "التوصيل قبل موعد الحفل بساعة",
    },
    items: [
      {
        id: 1,
        name: "بوفيه ضيافة شرقية (20 شخص)",
        quantity: 1,
        unitPrice: 1200000,
        subtotal: 1200000,
      },
      {
        id: 2,
        name: "تشكيلة حلويات شامية فاخرة",
        quantity: 1,
        unitPrice: 250000,
        subtotal: 250000,
      },
    ],
    services: ["تنسيق طاولة الضيافة", "أدوات تقديم"],
  },
  {
    id: 102,
    orderNumber: "#ORD-102",
    status: "preparing",
    totalAmount: 820000,
    currency: "ل.س.ج",
    createdAt: "2026-12-02T10:15:00.000Z",
    fulfillmentKind: "pickup",
    fulfillmentLabel: "استلام من الفرع",
    canCancel: false,
    delivery: {
      address: "فرع أبو رمانة",
      deliveryAt: "2026-12-03T16:00:00.000Z",
    },
    items: [
      {
        id: 3,
        name: "باقة معجنات ومقبلات مشكلة",
        quantity: 2,
        unitPrice: 410000,
        subtotal: 820000,
      },
    ],
  },
  {
    id: 103,
    orderNumber: "#ORD-103",
    status: "delivered",
    totalAmount: 2100000,
    currency: "ل.س.ج",
    createdAt: "2026-11-20T12:00:00.000Z",
    fulfillmentKind: "delivery",
    fulfillmentLabel: "توصيل للعنوان",
    canCancel: false,
    delivery: {
      address: "دمشق - المالكي - جانب الحديقة",
      deliveryAt: "2026-11-22T19:30:00.000Z",
    },
    items: [
      {
        id: 4,
        name: "وليمة مناسبات خاصة (30 شخص)",
        quantity: 1,
        unitPrice: 2100000,
        subtotal: 2100000,
      },
    ],
  },
  {
    id: 104,
    orderNumber: "#ORD-104",
    status: "cancelled",
    totalAmount: 650000,
    currency: "ل.س.ج",
    createdAt: "2026-11-15T09:00:00.000Z",
    fulfillmentKind: "delivery",
    fulfillmentLabel: "توصيل للعنوان",
    canCancel: false,
    delivery: {
      address: "دمشق - كفرسوسة",
    },
    items: [
      {
        id: 5,
        name: "ضيافة اجتماع عمل (10 أشخاص)",
        quantity: 1,
        unitPrice: 650000,
        subtotal: 650000,
      },
    ],
  },
  {
    id: 105,
    orderNumber: "#ORD-105",
    status: "completed",
    totalAmount: 1850000,
    currency: "ل.س.ج",
    createdAt: "2026-11-10T11:00:00.000Z",
    fulfillmentKind: "delivery",
    fulfillmentLabel: "توصيل للعنوان",
    canCancel: false,
    delivery: {
      address: "دمشق - أبو رمانة - شارع الجلاء",
      deliveryAt: "2026-11-12T17:00:00.000Z",
    },
    items: [
      {
        id: 6,
        name: "باقة ضيافة وحفلات متكاملة",
        quantity: 1,
        unitPrice: 1850000,
        subtotal: 1850000,
      },
    ],
  },
];

function readMockOrdersFromStorage(): Order[] {
  if (typeof window === "undefined") {
    return INITIAL_MOCK_ORDERS;
  }

  try {
    const raw = window.localStorage.getItem(MOCK_ORDERS_STORAGE_KEY);
    if (!raw) return INITIAL_MOCK_ORDERS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? (parsed as Order[])
      : INITIAL_MOCK_ORDERS;
  } catch {
    return INITIAL_MOCK_ORDERS;
  }
}

export function writeMockOrdersToStorage(orders: Order[]): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(MOCK_ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // تجاهل أخطاء التخزين المحلي
  }
}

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
    queryFn: async () => {
      if (USE_MOCK_ORDERS) {
        return { data: readMockOrdersFromStorage() };
      }
      return fetchOrders({
        limit: 50,
        sort: "createdAt",
        order: "desc",
      });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async (orderId: number): Promise<Partial<Order>> => {
      if (USE_MOCK_ORDERS) {
        await new Promise((resolve) => setTimeout(resolve, 350));
        return { id: orderId, status: "cancelled", canCancel: false };
      }
      return cancelOrderById(orderId);
    },
    onSuccess: (updatedOrder, orderId) => {
      queryClient.setQueryData(
        ORDERS_QUERY_KEY,
        (old: typeof ordersQuery.data) => {
          const baseList = Array.isArray(old?.data)
            ? old.data
            : USE_MOCK_ORDERS
              ? readMockOrdersFromStorage()
              : [];

          const nextList = baseList.map((item) =>
            item.id === orderId
              ? {
                  ...item,
                  ...updatedOrder,
                  status: updatedOrder.status ?? "cancelled",
                  canCancel: false,
                }
              : item
          );

          if (USE_MOCK_ORDERS) {
            writeMockOrdersToStorage(nextList);
          }

          return {
            ...old,
            data: nextList,
          };
        }
      );

      if (!USE_MOCK_ORDERS) {
        void queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEY });
      }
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