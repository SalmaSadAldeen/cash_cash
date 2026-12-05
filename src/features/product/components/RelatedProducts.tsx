"use client";

import { ProductCard } from "@/features/products/components/ProductCard";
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
          <ProductCard
            key={product.id}
            product={{
              id: Number(product.id),
              name: product.name ?? product.title,
              description: product.description,
              category: product.category,
              price: String(product.price),
              stock: product.stock ?? 0,
              imageUrl: product.imageUrl ?? null,
              isActive: product.isActive ?? true,
              createdAt: "",
              updatedAt: "",
              kind: product.kind,
              rating: product.rating,
              colors: product.colors.map((color) => color.value),
            }}
          />
        ))}
      </div>
    </section>
  );
}
