"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { registerApi, type RegisterApiResponse } from "../api/auth-api";
import type { RegisterFormValues } from "../schemas/auth-schema";
import { normalizeApiError, type ApiError } from "@/shared/lib/api-error";

interface UseRegisterOptions {
  onSuccess?: (data: RegisterApiResponse) => void | Promise<void>;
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
      const registration = await registerApi(values);

      const onSuccess = callOptions?.onSuccess ?? options?.onSuccess;
      await onSuccess?.(registration);

      const verificationEmail = registration.verification?.email ?? values.email;
      router.push(
        `/verify-code?flow=signup&email=${encodeURIComponent(verificationEmail.trim().toLowerCase())}`
      );
      return registration;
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
