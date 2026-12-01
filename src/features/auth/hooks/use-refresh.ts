"use client";

import * as React from "react";
import { refreshApi } from "../api/auth-api";
import { normalizeApiError, type ApiError } from "@/shared/lib/api-error";
import { useAuthStore } from "../store/use-auth-store";

export function useRefresh() {
  const [isPending, setIsPending] = React.useState(false);
  const [error, setError] = React.useState<ApiError | null>(null);

  const mutate = async () => {
    const { refreshToken, clearSession, setTokens } = useAuthStore.getState();
    if (!refreshToken) {
      clearSession();
      return null;
    }

    setIsPending(true);
    setError(null);
    try {
      const tokens = await refreshApi(refreshToken);
      setTokens(tokens);
      return tokens;
    } catch (cause) {
      const normalized = normalizeApiError(cause);
      setError(normalized);
      if (normalized.status === 401 || normalized.code === "UNAUTHENTICATED") {
        clearSession();
      }
      throw normalized;
    } finally {
      setIsPending(false);
    }
  };

  return { mutate, refresh: mutate, isPending, error };
}
