"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "../store/use-auth-store";

export function useAuthGuard(redirectTo = "/login") {
  const router = useRouter();
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  React.useEffect(() => {
    if (hasHydrated && !isAuthenticated) router.replace(redirectTo);
  }, [hasHydrated, isAuthenticated, redirectTo, router]);

  return { hasHydrated, isAuthenticated, isChecking: !hasHydrated };
}
