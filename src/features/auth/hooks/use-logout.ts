"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { logoutApi } from "../../auth/api/auth-api";
import { normalizeApiError, type ApiError } from "@/shared/lib/api-error";
import { useCartStore } from "@/features/cart/store/use-cart-store";
import { useAuthStore } from "../store/use-auth-store";

interface UseLogoutOptions {
  redirectTo?: string;
  allDevices?: boolean;
  onSuccess?: () => void;
  onError?: (error: ApiError) => void;
}

export function useLogout(options?: UseLogoutOptions) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isPending, setIsPending] = React.useState(false);
  const [error, setError] = React.useState<ApiError | null>(null);

  const mutate = async (callOptions?: Omit<UseLogoutOptions, "redirectTo">) => {
    setIsPending(true);
    setError(null);

    try {
      const { refreshToken, accessToken } = useAuthStore.getState();
      await logoutApi(
        refreshToken ?? undefined,
        accessToken ?? undefined,
        callOptions?.allDevices ?? options?.allDevices
      );

      const onSuccess = callOptions?.onSuccess ?? options?.onSuccess;
      onSuccess?.();
    } catch (err) {
      const normalized = normalizeApiError(err);
      setError(normalized);

      const onError = callOptions?.onError ?? options?.onError;
      onError?.(normalized);
    } finally {
      useCartStore.getState().clearCart();
      queryClient.removeQueries({ queryKey: ["cart"] });
      useAuthStore.getState().clearSession();
      setIsPending(false);
      router.replace(options?.redirectTo ?? "/login?next=/products");
    }
  };

  return { mutate, isPending, error };
}
