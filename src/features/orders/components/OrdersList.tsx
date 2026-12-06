"use client";

import type { Order, OrderTabKey } from "../types/order";
import { OrderCard } from "./OrderCard";
import { OrdersSkeleton } from "./OrdersSkeleton";

export interface OrdersListProps {
  orders: Order[];
  activeTab: OrderTabKey;
  isLoading: boolean;
  isCancellingId: number | null;
  error: string | null;
  onRetry?: () => void;
  onSelectOrder?: (orderId: number) => void;
  onCancelOrder?: (orderId: number) => void;
}

const EMPTY_TAB_MESSAGES: Record<OrderTabKey, string> = {
  current: "لا توجد حجوزات حالية في الوقت الحالي.",
  completed: "لا توجد حجوزات مكتملة حتى الآن.",
  cancelled: "لا توجد حجوزات ملغية.",
};

export function OrdersList({
  orders,
  activeTab,
  isLoading,
  isCancellingId,
  error,
  onRetry,
  onSelectOrder,
  onCancelOrder,
}: OrdersListProps) {
  if (isLoading) {
    return <OrdersSkeleton count={3} />;
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-[var(--color-danger)] bg-[var(--color-surface-bg)] p-6 text-center"
      >
        <p className="text-sm font-medium text-[var(--color-danger)]">{error}</p>
        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 rounded-full bg-[var(--color-berry)] px-5 py-2 text-xs font-medium text-[var(--color-primary-foreground)] transition-colors hover:bg-[var(--color-primary-hover)]"
          >
            إعادة المحاولة
          </button>
        ) : null}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="rounded-2xl border border-[var(--color-gray-light-2)] bg-[var(--color-background)] p-10 text-center">
        <p className="text-sm font-medium text-[var(--color-gray-dark-1)]">
          {EMPTY_TAB_MESSAGES[activeTab]}
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1312px] space-y-[20px]">
      {orders.map((order) => (
        <OrderCard
          key={order.id}
          order={order}
          isCancelling={isCancellingId === order.id}
          onSelectOrder={onSelectOrder}
          onCancelOrder={onCancelOrder}
        />
      ))}
    </div>
  );
}