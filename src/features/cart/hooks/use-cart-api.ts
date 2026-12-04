"use client";

import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { useAuthStore } from "@/features/auth/store/use-auth-store";
import type {
  AddCartItemRequest,
  CartResponse,
  UpdateCartItemRequest,
} from "@/features/cart/types/cart";
import { apiClient } from "@/shared/lib/api-client";
import { getErrorMessage, normalizeApiError } from "@/shared/lib/api-error";

const CART_QUERY_KEY = ["cart"] as const;

type CartApiResponse = CartResponse | { data: CartResponse };

function unwrapCartResponse(response: CartApiResponse): CartResponse {
  return "data" in response ? response.data : response;
}

function assertPositiveSafeInteger(value: number, field: string) {
  if (!Number.isSafeInteger(value) || value < 1) {
    throw new TypeError(`${field} must be a positive safe integer.`);
  }
}

function assertAuthenticated() {
  if (!useAuthStore.getState().isAuthenticated) {
    throw new Error("Authentication is required to modify the server cart.");
  }
}

async function getCart(signal?: AbortSignal): Promise<CartResponse> {
  const { data } = await apiClient.get<CartApiResponse>("/cart", { signal });
  return unwrapCartResponse(data);
}

export function useCartApi() {
  const queryClient = useQueryClient();
  const { hasHydrated, isAuthenticated } = useAuth();

  const cartQuery = useQuery({
    queryKey: CART_QUERY_KEY,
    enabled: hasHydrated && isAuthenticated,
    retry: false,
    queryFn: ({ signal }) => getCart(signal),
  });


  useEffect(() => {
    if (hasHydrated && !isAuthenticated) {
      queryClient.removeQueries({ queryKey: CART_QUERY_KEY });
    }
  }, [hasHydrated, isAuthenticated, queryClient]);

  const addItemMutation = useMutation({
    mutationFn: async (item: AddCartItemRequest) => {
      assertAuthenticated();
      assertPositiveSafeInteger(item.productId, "productId");
      assertPositiveSafeInteger(item.quantity, "quantity");

      const { data } = await apiClient.post<CartApiResponse>(
        "/cart/items",
        item,
      );
      return unwrapCartResponse(data);
    },
    onSuccess: (cart) => {
      if (useAuthStore.getState().isAuthenticated) {
        queryClient.setQueryData(CART_QUERY_KEY, cart);
      }
    },
  });

  const updateItemMutation = useMutation({
    mutationFn: async ({
      cartItemId,
      payload,
    }: {
      cartItemId: number;
      payload: UpdateCartItemRequest;
    }) => {
      assertAuthenticated();
      assertPositiveSafeInteger(cartItemId, "cartItemId");
      assertPositiveSafeInteger(payload.quantity, "quantity");

      const { data } = await apiClient.patch<CartApiResponse>(
        `/cart/items/${cartItemId}`,
        payload,
      );
      return unwrapCartResponse(data);
    },
    onSuccess: (cart) => {
      if (useAuthStore.getState().isAuthenticated) {
        queryClient.setQueryData(CART_QUERY_KEY, cart);
      }
    },
  });

  const removeItemMutation = useMutation({
    mutationFn: async (cartItemId: number) => {
      assertAuthenticated();
      assertPositiveSafeInteger(cartItemId, "cartItemId");

      try {
        await apiClient.delete(`/cart/items/${cartItemId}`);
      } catch (error) {
        const apiError = normalizeApiError(error);
        if (apiError.status !== 404 && apiError.code !== "NOT_FOUND") {
          throw apiError;
        }
      }

      return getCart();
    },
    onSuccess: (cart) => {
      if (useAuthStore.getState().isAuthenticated) {
        queryClient.setQueryData(CART_QUERY_KEY, cart);
      }
    },
  });

  const actionError =
    addItemMutation.error ??
    updateItemMutation.error ??
    removeItemMutation.error;
  const error = cartQuery.error ?? actionError;
  const normalizedError = error ? normalizeApiError(error) : null;

  return {
    cartQuery,
    addItemMutation,
    updateItemMutation,
    removeItemMutation,
    addItem: addItemMutation.mutateAsync,
    updateItem: updateItemMutation.mutateAsync,
    removeItem: removeItemMutation.mutateAsync,
    error: normalizedError,
    errorMessage: normalizedError ? getErrorMessage(normalizedError) : null,
    isStockError:
      normalizedError?.code === "OUT_OF_STOCK" ||
      normalizedError?.code === "PRODUCT_INACTIVE",
  };
}
