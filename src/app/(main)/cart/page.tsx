"use client";

import { CartStepper } from "@/features/cart/components/CartStepper";
import { CartTable } from "@/features/cart/components/CartTable";
import {
  CartRecommendations,
  CartRecommendationsSkeleton,
} from "@/features/cart/components/CartRecommendations";
import { useProducts } from "@/features/products/hooks/use-products";

export default function CartPage() {
  const { products, isLoading } = useProducts({ limit: 8 });

  return (
    <section
      className="checkout-page-bg bg-checkout-bg relative min-h-screen overflow-hidden px-[60px] py-10"
      dir="rtl"
    >
      <div className="relative z-10 w-full">
        <CartStepper activeStep={1} />
        <div className="mt-10">
          <CartTable />
        </div>
      </div>
      {isLoading ? (
        <CartRecommendationsSkeleton />
      ) : (
        <CartRecommendations products={products} />
      )}
    </section>
  );
}
