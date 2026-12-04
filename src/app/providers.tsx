"use client";

import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { useAuthStore } from "@/features/auth/store/use-auth-store";

export function Providers({ children }: { children: React.ReactNode }) {
  const setHasHydrated = useAuthStore((state) => state.setHasHydrated);

  const [queryClient] = React.useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            refetchOnWindowFocus: false,
          },
          mutations: {
            retry: 0,
          },
        },
      })
  );

  React.useEffect(() => {
    setHasHydrated(true);
  }, [setHasHydrated]);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster position="top-center" richColors dir="rtl" />
    </QueryClientProvider>
  );
}