"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { loginApi, type AuthSessionResponse } from "../api/auth-api";
import type { LoginFormValues } from "../schemas/auth-schema";
import { normalizeApiError, type ApiError } from "@/shared/lib/api-error";
import { useAuthStore } from "../store/use-auth-store";

interface UseLoginOptions {
  redirectTo?: string;
  onSuccess?: (data: AuthSessionResponse) => void | Promise<void>;
  onError?: (error: ApiError) => void;
}

export function useLogin(options?: UseLoginOptions) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, setIsPending] = React.useState(false);
  const [error, setError] = React.useState<ApiError | null>(null);

  const mutate = async (
    values: LoginFormValues,
    callOptions?: Omit<UseLoginOptions, "redirectTo">
  ) => {
    setIsPending(true);
    setError(null);

    try {
      const session = await loginApi(values);
      useAuthStore.getState().setSession?.({
        user: session.user,
        accessToken: session.accessToken,
        refreshToken: session.refreshToken,
        expiresIn: session.expiresIn,
      });

      const onSuccess = callOptions?.onSuccess ?? options?.onSuccess;
      await onSuccess?.(session);

      const nextParam = searchParams.get("next");
      const redirectTo =
        options?.redirectTo ??
        (nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")
          ? nextParam
          : "/");
      router.replace(redirectTo);
      return session;
    } catch (err) {
      const normalized = normalizeApiError(err);
      setError(normalized);

      const onError = callOptions?.onError ?? options?.onError;
      onError?.(normalized);
      if (normalized.code === "ACCOUNT_INACTIVE") {
        const email = values.email.trim().toLowerCase();
        router.push(`/verify-code?flow=signup&email=${encodeURIComponent(email)}`);
      }
      throw normalized;
    } finally {
      setIsPending(false);
    }
  };

  return { mutate, isPending, error };
}
