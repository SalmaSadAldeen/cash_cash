"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuthStore } from "../store/use-auth-store";

function getSafeRedirectPath(target: string | null): string {
  if (!target || !target.startsWith("/") || target.startsWith("//")) {
    return "/products";
  }
  return target;
}

const PUBLIC_AUTH_ROUTES = new Set([
  "/login",
  "/register",
  "/verify-code",
  "/forgot-password",
  "/reset-password",
]);

export function useAuthGuard(redirectTo = "/login") {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const isPublicAuthRoute = PUBLIC_AUTH_ROUTES.has(pathname);
  const shouldRedirect = !isPublicAuthRoute && hasHydrated && !isAuthenticated;

  React.useEffect(() => {
    if (!shouldRedirect) return;

    const queryString = searchParams.toString();
    const currentPath = queryString ? `${pathname}?${queryString}` : pathname;
    const destination = redirectTo.includes("next=")
      ? redirectTo
      : `${redirectTo}${redirectTo.includes("?") ? "&" : "?"}next=${encodeURIComponent(
          currentPath || "/checkout"
        )}`;

    router.replace(destination);
  }, [shouldRedirect, pathname, redirectTo, router, searchParams]);

  return {
    hasHydrated,
    isAuthenticated,
    isChecking: !hasHydrated,
  };
}

export function useRequireAuthForAction() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);

  const requireAuth = React.useCallback(
    (fallbackPath?: string) => {
      if (isAuthenticated) return true;

      const queryString = searchParams.toString();
      const currentPath =
        fallbackPath ??
        (pathname === "/checkout"
          ? queryString
            ? `${pathname}?${queryString}`
            : pathname
          : "/checkout");

      router.push(`/login?next=${encodeURIComponent(currentPath || "/checkout")}`);
      return false;
    },
    [isAuthenticated, pathname, router, searchParams]
  );

  return {
    isAuthenticated,
    hasHydrated,
    requireAuth,
  };
}

export function usePostLoginRedirect(defaultPath = "/products") {
  const router = useRouter();
  const searchParams = useSearchParams();

  const redirectAfterLogin = React.useCallback(() => {
    const nextParam = searchParams.get("next");
    const safeTarget = getSafeRedirectPath(nextParam);
    router.replace(safeTarget || defaultPath);
  }, [defaultPath, router, searchParams]);

  return { redirectAfterLogin };
}