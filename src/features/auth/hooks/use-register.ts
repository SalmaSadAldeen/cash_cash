"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { registerApi, type AuthSessionResponse } from "../api/auth-api";
import type { RegisterFormValues } from "../schemas/auth-schema";
import { normalizeApiError, type ApiError } from "@/shared/lib/api-error";
import { useAuthStore } from "../store/use-auth-store";

interface UseRegisterOptions {
  onSuccess?: (data: AuthSessionResponse) => void;
  onError?: (error: ApiError) => void;
}

export function useRegister(options?: UseRegisterOptions) {
  const router = useRouter();
  const [isPending, setIsPending] = React.useState(false);
  const [error, setError] = React.useState<ApiError | null>(null);

  const mutate = async (
    values: RegisterFormValues,
    callOptions?: UseRegisterOptions
  ) => {
    setIsPending(true);
    setError(null);

    try {
      const session = await registerApi(values);
      useAuthStore.getState().setSession?.({
        user: session.user,
        accessToken: session.accessToken,
        refreshToken: session.refreshToken,
      });

      const onSuccess = callOptions?.onSuccess ?? options?.onSuccess;
      onSuccess?.(session);

      router.push(
        `/verify-code?flow=signup&email=${encodeURIComponent(values.email)}`
      );
      return session;
    } catch (err) {
      const normalized = normalizeApiError(err);
      setError(normalized);

      const onError = callOptions?.onError ?? options?.onError;
      onError?.(normalized);
      throw normalized;
    } finally {
      setIsPending(false);
    }
  };

  return { mutate, isPending, error };
}