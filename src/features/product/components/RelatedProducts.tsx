"use client";

import { ProductCard } from "@/features/product/components/ProductCard";
import type { Product } from "@/features/product/types/product.types";

type RelatedProductsProps = {
  products: Product[];
};

export function RelatedProducts({ products }: RelatedProductsProps) {
  return (
    <section className="min-w-0" dir="rtl">
      <h2 className="text-[24px] font-bold leading-[100%] text-gray-dark-2">
        قد يناسبك
      </h2>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}