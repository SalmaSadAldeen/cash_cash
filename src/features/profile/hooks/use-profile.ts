"use client";

import * as React from "react";
import {
  getProfileApi,
  updateProfileApi,
  type UpdateProfilePayload,
} from "../api/profile-api";
import type { AuthUser } from "@/features/auth/api/auth-api";
import { useAuthStore } from "@/features/auth/store/use-auth-store";
import { normalizeApiError, type ApiError } from "@/shared/lib/api-error";

interface UpdateProfileCallbacks {
  onSuccess?: (user: AuthUser) => void | Promise<void>;
  onError?: (error: ApiError) => void;
}

export interface UseProfileOptions {
  fetchProfile?: boolean;
}

export function useProfile(options?: UseProfileOptions) {
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const storeHydrated = useAuthStore((state) => state.hasHydrated);
  const setUser = useAuthStore((state) => state.setUser);
  const setHasHydrated = useAuthStore((state) => state.setHasHydrated);
  const shouldFetchProfile = options?.fetchProfile !== false;

  const [isLoading, setIsLoading] = React.useState(false);
  const [isUpdating, setIsUpdating] = React.useState(false);
  const [error, setError] = React.useState<ApiError | null>(null);
  const fetchStarted = React.useRef(false);

  const hasSession = Boolean(isAuthenticated || accessToken);

  React.useEffect(() => {
    if (useAuthStore.persist?.hasHydrated()) {
      setHasHydrated(true);
      return;
    }

    const unsub = useAuthStore.persist?.onFinishHydration(() => {
      setHasHydrated(true);
    });

    // Fallback لضمان عدم التعليق أبداً بعد تركيب المكون بالمتصفح
    setHasHydrated(true);

    return unsub;
  }, [setHasHydrated]);

  React.useEffect(() => {
    if (!hasSession) {
      fetchStarted.current = false;
    }
  }, [hasSession]);

  const refetch = React.useCallback(async (): Promise<AuthUser | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const freshUser = await getProfileApi();
      setUser(freshUser);
      return freshUser;
    } catch (err) {
      const normalized = normalizeApiError(err);
      setError(normalized);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [setUser]);

  React.useEffect(() => {
    if (
      !shouldFetchProfile ||
      !storeHydrated ||
      !hasSession ||
      fetchStarted.current
    ) {
      return;
    }

    fetchStarted.current = true;

    getProfileApi()
      .then((freshUser) => {
        setUser(freshUser);
      })
      .catch((err) => {
        setError(normalizeApiError(err));
      });
  }, [shouldFetchProfile, storeHydrated, hasSession, setUser]);

  const updateProfile = React.useCallback(
    async (
      payload: UpdateProfilePayload,
      callbacks?: UpdateProfileCallbacks
    ): Promise<AuthUser> => {
      setIsUpdating(true);
      setError(null);

      try {
        const updatedUser = await updateProfileApi(payload);
        setUser(updatedUser);
        await callbacks?.onSuccess?.(updatedUser);
        return updatedUser;
      } catch (err) {
        const normalized = normalizeApiError(err);
        setError(normalized);
        callbacks?.onError?.(normalized);
        throw normalized;
      } finally {
        setIsUpdating(false);
      }
    },
    [setUser]
  );

  return {
    profile: hasSession ? user : null,
    isLoading: !storeHydrated || (isLoading && !user),
    isUpdating,
    error: hasSession ? error : null,
    refetch,
    updateProfile,
  };
}