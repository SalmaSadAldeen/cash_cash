"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { CheckoutView } from "@/features/checkout/components/CheckoutView";

function CheckoutContent() {
  const searchParams = useSearchParams();
  const isDirectBuy = searchParams.get("mode") === "direct";

  return <CheckoutView isDirectBuy={isDirectBuy} />;
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={null}>
      <CheckoutContent />
    </Suspense>
  );
}