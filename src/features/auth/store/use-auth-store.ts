"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { AuthUser } from "../api/auth-api";

export interface AuthSessionInput {
  user: AuthUser;
  accessToken: string;
  refreshToken?: string;
  expiresIn: number;
}

export interface AuthTokenInput {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  expiresIn: number | null;
  accessTokenExpiresAt: number | null;
  isAuthenticated: boolean;
  hasHydrated: boolean;
  setSession: (session: AuthSessionInput) => void;
  setTokens: (tokens: AuthTokenInput) => void;
  setUser: (user: AuthUser | null) => void;
  clearSession: () => void;
  setHasHydrated: (hydrated: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      expiresIn: null,
      accessTokenExpiresAt: null,
      isAuthenticated: false,
      hasHydrated: false,

      setSession: ({ user, accessToken, refreshToken, expiresIn }) =>
        set({
          user,
          accessToken,
          refreshToken: refreshToken ?? null,
          expiresIn,
          accessTokenExpiresAt: Date.now() + expiresIn * 1000,
          isAuthenticated: Boolean(user && accessToken),
        }),

      setTokens: ({ accessToken, refreshToken, expiresIn }) =>
        set((state) => ({
          accessToken,
          refreshToken,
          expiresIn,
          accessTokenExpiresAt: Date.now() + expiresIn * 1000,
          isAuthenticated: Boolean(state.user && accessToken),
        })),

      setUser: (user) =>
        set((state) => ({
          user,
          isAuthenticated: Boolean(user && state.accessToken),
        })),

      clearSession: () =>
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          expiresIn: null,
          accessTokenExpiresAt: null,
          isAuthenticated: false,
        }),

      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),
    }),
    {
      name: "cash_cash_auth",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        expiresIn: state.expiresIn,
        accessTokenExpiresAt: state.accessTokenExpiresAt,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;

        const isExpiredWithoutRefresh =
          state.accessTokenExpiresAt &&
          state.accessTokenExpiresAt <= Date.now() &&
          !state.refreshToken;

        if (isExpiredWithoutRefresh) {
          state.clearSession();
          state.setHasHydrated(true);
          return;
        }

        const hasValidAuth = Boolean(
          state.user && (state.accessToken || state.refreshToken)
        );

        useAuthStore.setState({
          isAuthenticated: hasValidAuth,
          hasHydrated: true,
        });
      },
    }
  )
);

if (typeof window !== "undefined") {
  useAuthStore.persist?.onFinishHydration(() => {
    useAuthStore.setState({ hasHydrated: true });
  });

  if (useAuthStore.persist?.hasHydrated()) {
    useAuthStore.setState({ hasHydrated: true });
  }
}