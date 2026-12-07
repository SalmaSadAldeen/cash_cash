"use client";

import { useCallback } from "react";
import { toast } from "sonner";
import { useAuthStore } from "@/features/auth/store/use-auth-store";
import { useCartApi } from "@/features/cart/hooks/use-cart-api";
import {
  readGuestCartItems,
  useGuestCart,
  type GuestCartItem,
} from "@/features/cart/hooks/use-guest-cart";
import { useCartStore } from "@/features/cart/store/use-cart-store";
import { normalizeApiError } from "@/shared/lib/api-error";
import type { CartResponse } from "@/features/cart/types/cart";

export interface CartMergeResult {
  rejected: GuestCartItem[];
  deferred: boolean;
}

const REJECTED_LINE_CODES = new Set([
  "NOT_FOUND",
  "OUT_OF_STOCK",
  "PRODUCT_INACTIVE",
]);

let mergeInFlight: Promise<CartMergeResult> | null = null;

export function useCartMerge() {
  const { addItem, cartQuery } = useCartApi();
  const {
    clearCart: clearGuestCart,
    removeItem: removeGuestCartItem,
  } = useGuestCart();
  const refetchCart = cartQuery.refetch;
  const setServerCart = useCartStore((state) => state.setServerCart);
  const setGuestItems = useCartStore((state) => state.setGuestItems);
  const removeGuestStoreItem = useCartStore(
    (state) => state.removeGuestItem,
  );
  const setMode = useCartStore((state) => state.setMode);

  const mergeGuestCart = useCallback(async (): Promise<CartMergeResult> => {
    if (mergeInFlight) return mergeInFlight;

    const merge = async (): Promise<CartMergeResult> => {
      const storedLines = readGuestCartItems();
      const sourceLines =
        storedLines.length > 0
          ? storedLines
          : useCartStore.getState().guestItems;
      const result: CartMergeResult = { rejected: [], deferred: false };

      if (sourceLines.length === 0) return result;

      const quantitiesByProduct = new Map<number, number>();
      for (const line of sourceLines) {
        const quantity =
          (quantitiesByProduct.get(line.productId) ?? 0) + line.quantity;
        if (!Number.isSafeInteger(quantity)) {
          result.deferred = true;
          toast.error(
            "تعذر تعبئة السلة لأن إجمالي كمية أحد المنتجات تجاوز الحد المسموح.",
          );
          return result;
        }
        quantitiesByProduct.set(line.productId, quantity);
      }
      const lines = [...quantitiesByProduct].map(([productId, quantity]) => ({
        productId,
        quantity,
      }));

      if (!useAuthStore.getState().isAuthenticated) {
        result.deferred = true;
        toast.warning("تعذر تعبئة السلة قبل اكتمال تسجيل الدخول؛ ستبقى محفوظة للمحاولة لاحقاً.");
        return result;
      }

      setMode("server");
      let latestCart: CartResponse | null = null;

      for (const line of lines) {
        if (!useAuthStore.getState().isAuthenticated) {
          result.deferred = true;
          toast.warning("انتهت الجلسة أثناء تعبئة السلة؛ ستبقى محفوظة للمحاولة لاحقاً.");
          return result;
        }

        try {
          latestCart = await addItem(line);
          if (useAuthStore.getState().isAuthenticated) {
            setServerCart(latestCart);
          }
          removeGuestCartItem(line.productId);
          removeGuestStoreItem(line.productId);
        } catch (error) {
          const apiError = normalizeApiError(error);
          if (REJECTED_LINE_CODES.has(apiError.code)) {
            result.rejected.push(line);
            continue;
          }

          result.deferred = true;
          toast.error(
            `تعذر إكمال تعبئة السلة (${apiError.userMessage}). ستبقى السلة محفوظة للمحاولة لاحقاً.`,
          );
          return result;
        }
      }

      if (!useAuthStore.getState().isAuthenticated) {
        result.deferred = true;
        toast.warning("انتهت الجلسة أثناء تعبئة السلة؛ ستبقى محفوظة للمحاولة لاحقاً.");
        return result;
      }

      clearGuestCart();
      setGuestItems([]);

      if (result.rejected.length > 0) {
        toast.warning(
          `تم تعبئة السلة مع استثناء ${result.rejected.length} منتج غير متاح أو غير موجود.`,
        );
      }

      try {
        const refreshedCart = await refetchCart({
          throwOnError: true,
        });
        if (
          refreshedCart.data &&
          useAuthStore.getState().isAuthenticated
        ) {
          latestCart = refreshedCart.data;
          setServerCart(refreshedCart.data);
        }
      } catch {
        if (useAuthStore.getState().isAuthenticated) {
          if (latestCart) setServerCart(latestCart);
          toast.warning(
            "تم تعبئة السلة، لكن تعذر تحديث بياناتها من الخادم. أعد تحميل السلة لاحقاً.",
          );
        }
      }

      return result;
    };

    const pendingMerge = merge();
    mergeInFlight = pendingMerge;
    try {
      return await pendingMerge;
    } catch (error) {
      const apiError = normalizeApiError(error);
      toast.error(
        `تعذر إكمال تعبئة السلة (${apiError.userMessage}). ستبقى السلة محفوظة للمحاولة لاحقاً.`,
      );
      return { rejected: [], deferred: true };
    } finally {
      if (mergeInFlight === pendingMerge) mergeInFlight = null;
    }
  }, [
    addItem,
    clearGuestCart,
    refetchCart,
    removeGuestCartItem,
    removeGuestStoreItem,
    setGuestItems,
    setMode,
    setServerCart,
  ]);

  return { mergeGuestCart };
}