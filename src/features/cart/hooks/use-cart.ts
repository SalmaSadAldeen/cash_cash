"use client";

import { useCallback, useEffect, useState } from "react";
import type { CartItem } from "@/features/cart/types/cart";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { useAuthStore } from "@/features/auth/store/use-auth-store";
import { useCartApi } from "@/features/cart/hooks/use-cart-api";
import { useGuestCart } from "@/features/cart/hooks/use-guest-cart";
import {
  useCartStore,
  type GuestCartLine,
} from "@/features/cart/store/use-cart-store";
import { getErrorMessage } from "@/shared/lib/api-error";

export type CartLineView =
  | { type: "server"; item: CartItem }
  | ({ type: "guest" } & GuestCartLine);

export interface AddCartLineInput {
  productId: number;
  quantity: number;
  name?: string;
  imageUrl?: string;
  unitPrice?: number | string;
}

function parseNumericPrice(price: number | string | undefined): number | null {
  if (typeof price === "number") {
    return Number.isFinite(price) ? price : null;
  }
  if (typeof price === "string") {
    const cleaned = price.replace(/[^0-9.-]/g, "");
    if (!cleaned) return null;
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function isStockLimitErrorMessage(message: string): boolean {
  const normalized = message.toLowerCase();
  return (
    message.includes("غير متوفرة") ||
    message.includes("غير متوفر") ||
    message.includes("الكمية") ||
    message.includes("المخزون") ||
    normalized.includes("stock") ||
    normalized.includes("quantity") ||
    normalized.includes("available") ||
    normalized.includes("exceed")
  );
}

export function useCart() {
  const { hasHydrated, isAuthenticated } = useAuth();
  const {
    items: guestCartItems,
    isReady: isGuestCartReady,
    addItem: addGuestStorageItem,
    updateQuantity: updateGuestStorageQuantity,
    removeItem: removeGuestStorageItem,
    clearCart: clearGuestStorageCart,
  } = useGuestCart();
  const {
    cartQuery,
    addItem: addServerItem,
    updateItem: updateServerItem,
    removeItem: removeServerItem,
    errorMessage: cartApiErrorMessage,
  } = useCartApi();

  const [maxReachedItemIds, setMaxReachedItemIds] = useState<number[]>([]);

  const serverCart = useCartStore((state) => state.serverCart);
  const isLoading = useCartStore((state) => state.isLoading);
  const error = useCartStore((state) => state.error);
  const setMode = useCartStore((state) => state.setMode);
  const setServerCart = useCartStore((state) => state.setServerCart);
  const setGuestItems = useCartStore((state) => state.setGuestItems);
  const addGuestItem = useCartStore((state) => state.addGuestItem);
  const updateGuestQuantity = useCartStore(
    (state) => state.updateGuestQuantity,
  );
  const removeGuestItem = useCartStore((state) => state.removeGuestItem);
  const clearStore = useCartStore((state) => state.clearCart);
  const setLoading = useCartStore((state) => state.setLoading);
  const setError = useCartStore((state) => state.setError);
  const queryErrorMessage = cartQuery.error ? cartApiErrorMessage : null;

  useEffect(() => {
    if (!isGuestCartReady) {
      setLoading(true);
      return;
    }

    if (!hasHydrated) {
      setMode("guest");
      setGuestItems(guestCartItems);
      setLoading(false);
      setError(null);
      return;
    }

    const activeMode = isAuthenticated ? "server" : "guest";
    setMode(activeMode);

    if (activeMode === "guest") {
      setGuestItems(guestCartItems);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(cartQuery.isFetching);
    if (cartQuery.data) {
      setServerCart(cartQuery.data);
      if (!cartQuery.error) setError(null);
    } else if (cartQuery.error) {
      setError(queryErrorMessage);
    }
  }, [
    hasHydrated,
    isAuthenticated,
    isGuestCartReady,
    guestCartItems,
    cartQuery.data,
    cartQuery.error,
    cartQuery.isFetching,
    queryErrorMessage,
    setError,
    setGuestItems,
    setLoading,
    setMode,
    setServerCart,
  ]);

  const activeMode = isAuthenticated ? "server" : "guest";
  const activeServerCart = activeMode === "server" ? serverCart : null;

  const items: CartLineView[] =
    activeMode === "server"
      ? (activeServerCart?.items ?? []).map((item) => ({
          type: "server" as const,
          item,
        }))
      : (guestCartItems ?? []).map((item) => ({ type: "guest", ...item }));

  const runServerAction = useCallback(
    async (
      operation: () => Promise<NonNullable<typeof serverCart>>,
      options?: { itemId?: number; suppressStockError?: boolean },
    ): Promise<boolean> => {
      setLoading(true);
      setError(null);

      try {
        const updatedCart = await operation();
        if (!useAuthStore.getState().isAuthenticated) return false;
        setServerCart(updatedCart);
        if (options?.itemId !== undefined) {
          setMaxReachedItemIds((prev) =>
            prev.filter((id) => id !== options.itemId),
          );
        }
        return true;
      } catch (actionError) {
        const message = getErrorMessage(actionError);
        if (
          options?.suppressStockError &&
          options.itemId !== undefined &&
          isStockLimitErrorMessage(message)
        ) {
          const targetId = options.itemId;
          setMaxReachedItemIds((prev) =>
            prev.includes(targetId) ? prev : [...prev, targetId],
          );
          setError(null);
          return false;
        }
        setError(message);
        return false;
      } finally {
        setLoading(false);
      }
    },
    [setError, setLoading, setServerCart],
  );

  const addItem = useCallback(
    async ({
      productId,
      quantity,
      name,
      imageUrl,
      unitPrice,
    }: AddCartLineInput) => {
      if (
        typeof window !== "undefined" &&
        !useAuthStore.getState().hasHydrated &&
        !useAuthStore.persist?.hasHydrated()
      ) {
        await new Promise<void>((resolve) => {
          const timer = window.setTimeout(() => {
            unsubscribe();
            resolve();
          }, 800);

          const unsubscribe = useAuthStore.subscribe((state) => {
            if (state.hasHydrated) {
              window.clearTimeout(timer);
              unsubscribe();
              resolve();
            }
          });
        });
      }

      const authState = useAuthStore.getState();
      const currentMode = authState.isAuthenticated ? "server" : "guest";

      if (currentMode === "server") {
        return runServerAction(() =>
          addServerItem({ productId, quantity }),
        );
      }

      const payload = { productId, quantity, name, imageUrl, unitPrice };
      addGuestStorageItem(payload);
      addGuestItem(payload);
      return (
        Number.isSafeInteger(productId) &&
        productId > 0 &&
        Number.isSafeInteger(quantity) &&
        quantity > 0
      );
    },
    [
      addGuestItem,
      addGuestStorageItem,
      addServerItem,
      runServerAction,
    ],
  );

  const updateQuantity = useCallback(
    async (itemId: number, quantity: number) => {
      if (!hasHydrated) {
        setError("انتظر حتى تكتمل قراءة حالة تسجيل الدخول.");
        return;
      }

      if (activeMode === "server") {
        const cartItem = activeServerCart?.items.find(
          (item) => item.id === itemId,
        );
        if (!cartItem) {
          setError("The cart item could not be found.");
          return;
        }

        const isIncreasing = quantity > cartItem.quantity;

        await runServerAction(
          () =>
            updateServerItem({
              cartItemId: itemId,
              payload: { quantity },
            }),
          { itemId, suppressStockError: isIncreasing },
        );
        return;
      }

      updateGuestStorageQuantity(itemId, quantity);
      updateGuestQuantity(itemId, quantity);
    },
    [
      activeMode,
      activeServerCart,
      hasHydrated,
      updateGuestStorageQuantity,
      runServerAction,
      setError,
      updateServerItem,
      updateGuestQuantity,
    ],
  );

  const removeItem = useCallback(
    async (itemId: number) => {
      if (!hasHydrated) {
        setError("انتظر حتى تكتمل قراءة حالة تسجيل الدخول.");
        return;
      }

      if (activeMode === "server") {
        if (!activeServerCart?.items.some((item) => item.id === itemId)) {
          setError("The cart item could not be found.");
          return;
        }

        const removed = await runServerAction(() => removeServerItem(itemId));
        if (removed) {
          setMaxReachedItemIds((prev) => prev.filter((id) => id !== itemId));
        }
        return;
      }

      removeGuestStorageItem(itemId);
      removeGuestItem(itemId);
      setMaxReachedItemIds((prev) => prev.filter((id) => id !== itemId));
    },
    [
      activeMode,
      activeServerCart,
      hasHydrated,
      removeGuestItem,
      removeGuestStorageItem,
      removeServerItem,
      runServerAction,
      setError,
    ],
  );

  const clearCart = useCallback(async () => {
    if (!hasHydrated) {
      setError("انتظر حتى تكتمل قراءة حالة تسجيل الدخول.");
      return;
    }

    if (activeMode !== "server") {
      clearGuestStorageCart();
      clearStore();
      setMaxReachedItemIds([]);
      return;
    }

    const currentCart = activeServerCart;
    if (!currentCart) {
      setError("The cart has not been loaded yet.");
      return;
    }

    await runServerAction(async () => {
      let updatedCart = currentCart;
      for (const item of currentCart.items ?? []) {
        updatedCart = await removeServerItem(item.id);
        setServerCart(updatedCart);
      }
      setMaxReachedItemIds([]);
      return updatedCart;
    });
  }, [
    activeMode,
    activeServerCart,
    clearGuestStorageCart,
    clearStore,
    hasHydrated,
    removeServerItem,
    runServerAction,
    setError,
    setServerCart,
  ]);

  const totalQuantity =
    activeMode === "server"
      ? (activeServerCart?.totalItems ?? 0)
      : guestCartItems.reduce((total, item) => total + item.quantity, 0);

  const unitPricesSum =
    activeMode === "server"
      ? (activeServerCart?.items.reduce(
          (sum, item) => sum + (parseNumericPrice(item.unitPrice) ?? 0),
          0,
        ) ?? 0)
      : guestCartItems.reduce(
          (sum, item) => sum + (parseNumericPrice(item.unitPrice) ?? 0),
          0,
        );

  const itemsSubtotalSum =
    activeMode === "server"
      ? (activeServerCart?.items.reduce((sum, item) => {
          const sub = parseNumericPrice(item.subtotal);
          if (sub !== null) return sum + sub;
          const unit = parseNumericPrice(item.unitPrice) ?? 0;
          return sum + unit * item.quantity;
        }, 0) ?? 0)
      : guestCartItems.reduce((sum, item) => {
          const unit = parseNumericPrice(item.unitPrice) ?? 0;
          return sum + unit * item.quantity;
        }, 0);

  const firstPaymentUnderPrice = unitPricesSum / 2;
  const firstPaymentUnderTotal = itemsSubtotalSum / 2;

  const totalAmount =
    activeMode === "server"
      ? (activeServerCart?.totalAmount ?? null)
      : itemsSubtotalSum > 0 || guestCartItems.length > 0
        ? itemsSubtotalSum.toFixed(2)
        : null;

  return {
    mode: activeMode,
    items,
    maxReachedItemIds,
    totalQuantity,
    totalAmount,
    unitPricesSum,
    itemsSubtotalSum,
    firstPaymentUnderPrice,
    firstPaymentUnderTotal,
    isLoading:
      !hasHydrated ||
      (activeMode === "guest"
        ? !isGuestCartReady
        : isLoading || cartQuery.isFetching),
    isInitialLoading:
      activeMode === "guest"
        ? !isGuestCartReady
        : !activeServerCart && cartQuery.isFetching,
    error: error ?? cartApiErrorMessage,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    refresh: cartQuery.refetch,
  };
}