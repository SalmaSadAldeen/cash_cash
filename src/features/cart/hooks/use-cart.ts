"use client";

import { useCallback, useEffect } from "react";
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
  const queryErrorMessage = cartQuery.error
    ? cartApiErrorMessage
    : null;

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

    setLoading(cartQuery.isPending || cartQuery.isFetching);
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
    cartQuery.isPending,
    queryErrorMessage,
    setError,
    setGuestItems,
    setLoading,
    setMode,
    setServerCart,
  ]);

  const activeMode = isAuthenticated ? "server" : "guest";
  const activeServerCart =
    activeMode === "server" ? serverCart : null;
  const items: CartLineView[] =
    activeMode === "server"
      ? (activeServerCart?.items.map((item) => ({
          type: "server" as const,
          item,
        })) ?? [])
      : guestCartItems.map((item) => ({ type: "guest", ...item }));

  const runServerAction = useCallback(
    async (
      operation: () => Promise<NonNullable<typeof serverCart>>,
    ): Promise<boolean> => {
      setLoading(true);
      setError(null);

      try {
        const updatedCart = await operation();
        if (!useAuthStore.getState().isAuthenticated) return false;
        setServerCart(updatedCart);
        return true;
      } catch (actionError) {
        setError(getErrorMessage(actionError));
        return false;
      } finally {
        setLoading(false);
      }
    },
    [setError, setLoading, setServerCart],
  );

  const addItem = useCallback(
    async ({ productId, quantity }: { productId: number; quantity: number }) => {
      if (!hasHydrated) {
        setError("انتظر حتى تكتمل قراءة حالة تسجيل الدخول.");
        return false;
      }

      if (activeMode === "server") {
        return runServerAction(() =>
          addServerItem({ productId, quantity }),
        );
      }

      addGuestStorageItem({ productId, quantity });
      addGuestItem({ productId, quantity });
      return (
        Number.isSafeInteger(productId) &&
        productId > 0 &&
        Number.isSafeInteger(quantity) &&
        quantity > 0
      );
    },
    [
      activeMode,
      addGuestItem,
      addGuestStorageItem,
      addServerItem,
      hasHydrated,
      runServerAction,
      setError,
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

        await runServerAction(() =>
          updateServerItem({
            cartItemId: itemId,
            payload: { quantity },
          }),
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

        await runServerAction(() => removeServerItem(itemId));
        return;
      }

      removeGuestStorageItem(itemId);
      removeGuestItem(itemId);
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
      return;
    }

    const currentCart = activeServerCart;
    if (!currentCart) {
      setError("The cart has not been loaded yet.");
      return;
    }

    await runServerAction(async () => {
      let updatedCart = currentCart;
      for (const item of currentCart.items) {
        updatedCart = await removeServerItem(item.id);
        setServerCart(updatedCart);
      }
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
  const totalAmount =
    activeMode === "server" ? activeServerCart?.totalAmount ?? null : null;

  return {
    mode: activeMode,
    items,
    totalQuantity,
    totalAmount,
    isLoading:
      !hasHydrated ||
      (activeMode === "guest" ? !isGuestCartReady : isLoading || cartQuery.isFetching),
    isInitialLoading:
      (activeMode === "guest"
        ? !isGuestCartReady
        : !activeServerCart && (cartQuery.isPending || cartQuery.isFetching)),
    error: error ?? cartApiErrorMessage,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    refresh: cartQuery.refetch,
  };
}
