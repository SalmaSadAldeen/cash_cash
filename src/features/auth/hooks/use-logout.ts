"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { logoutApi } from "../../auth/api/auth-api";
import { normalizeApiError, type ApiError } from "@/shared/lib/api-error";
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

  const cleanupClientSession = React.useCallback(() => {
    useAuthStore.getState().clearSession();

    queryClient.removeQueries({
      predicate: (query) => query.queryKey[0] !== "cart",
    });

    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem("auth-storage");
      } catch {
        // تجاهل أخطاء الوصول للتخزين إن وجدت
      }
    }
  }, [queryClient]);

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
      cleanupClientSession();
      setIsPending(false);
      router.replace(options?.redirectTo ?? "/login?next=/products");
    }
  };

  return { mutate, isPending, error };
}