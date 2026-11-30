import { CheckoutView } from "@/features/checkout/components/CheckoutView";
import { Suspense } from "react";

export default function CheckoutPage() {
  return (
    <Suspense fallback={null}>
      <CheckoutView />
    </Suspense>
  );
}