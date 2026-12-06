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
        {products.map((product) => {
          const resolvedId = Number(product.id);
          const resolvedImageUrl = product.imageUrl ?? product.images?.[0] ?? null;
          const resolvedImages =
            Array.isArray(product.images) && product.images.length > 0
              ? product.images
              : resolvedImageUrl
                ? [resolvedImageUrl]
                : [];
          const resolvedProductType =
            (product as { productType?: "READY_MADE_PACKAGE" | "INDIVIDUAL_ITEMS" })
              .productType ?? undefined;

          return (
            <ProductCard
              key={product.id}
              product={{
                id: Number.isNaN(resolvedId) ? 0 : resolvedId,
                name: product.name ?? product.title,
                description: product.description ?? "",
                category: product.category ?? "",
                price: String(product.price),
                stock: product.stock ?? 0,
                imageUrl: resolvedImageUrl,
                images: resolvedImages,
                isActive: product.isActive ?? true,
                createdAt: "",
                updatedAt: "",
                kind: product.kind,
                rating: product.rating,
                productType: resolvedProductType,
                colors: product.colors?.map((color) => color.value) ?? [],
              }}
            />
          );
        })}
      </div>
    </section>
  );
}