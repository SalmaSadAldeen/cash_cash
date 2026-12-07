"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { CheckoutView } from "@/features/checkout/components/CheckoutView";
import { useAuthGuard } from "@/features/auth/hooks/use-auth-guard";

function CheckoutContent() {
  const searchParams = useSearchParams();
  const { hasHydrated, isAuthenticated } = useAuthGuard();
  const isDirectBuy = searchParams.get("mode") === "direct";

  if (!hasHydrated || !isAuthenticated) return null;

  return <CheckoutView isDirectBuy={isDirectBuy} />;
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={null}>
      <CheckoutContent />
    </Suspense>
  );
}
