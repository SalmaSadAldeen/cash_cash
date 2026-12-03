// src/features/cancel-order/hooks/use-cancel-order.ts
"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { getErrorMessage } from "@/shared/lib/api-error";
import type { Order } from "@/features/orders/types/order";
import { cancelOrder } from "../api/cancel-order.api";

export interface UseCancelOrderOptions {
  onSuccess?: (cancelledOrder: Order) => void;
}

export function useCancelOrder({ onSuccess }: UseCancelOrderOptions = {}) {
  const [successOpen, setSuccessOpen] = useState(false);

  const mutation = useMutation<Order, unknown, number | string>({
    mutationFn: (orderId) => cancelOrder(orderId),
    onSuccess: (cancelledOrder) => {
      setSuccessOpen(true);
      onSuccess?.(cancelledOrder);
    },
  });

  return {
    cancelOrderMutation: mutation.mutate,
    isCancelling: mutation.isPending,
    errorMessage: mutation.isError ? getErrorMessage(mutation.error) : null,
    successOpen,
    setSuccessOpen,
    reset: mutation.reset,
  };
}