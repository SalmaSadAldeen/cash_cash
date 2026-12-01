"use client";

import { useAuthStore } from "../store/use-auth-store";
import { useShallow } from "zustand/react/shallow";

export function useAuth() {
  return useAuthStore(useShallow((state) => ({
    user: state.user,
    accessToken: state.accessToken,
    refreshToken: state.refreshToken,
    expiresIn: state.expiresIn,
    isAuthenticated: state.isAuthenticated,
    hasHydrated: state.hasHydrated,
  })));
}
