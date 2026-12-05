"use client";

import { useQuery } from "@tanstack/react-query";
import { ProductDetailsSkeleton } from "@/features/product/components/ProductDetailsSkeleton";
import { ProductDetailsInfo } from "@/features/product/components/ProductDetailsInfo";
import { ProductGallery } from "@/features/product/components/ProductGallery";
import { ProductReviews } from "@/features/product/components/ProductReviews";
import { RelatedProducts } from "@/features/product/components/RelatedProducts";
import {
  fetchProductDetails,
  fetchRelatedProducts,
} from "@/features/product/api/product.api";
import { getErrorMessage } from "@/shared/lib/api-error";

type ProductDetailsContentProps = {
  id: string;
};

export function ProductDetailsContent({ id }: ProductDetailsContentProps) {
  const productQuery = useQuery({
    queryKey: ["product-details", id],
    queryFn: ({ signal }) => fetchProductDetails(id, signal),
    retry: false,
  });

  const currentProduct = productQuery.data;
  const relatedProductsQuery = useQuery({
    queryKey: ["related-products", id, currentProduct?.productType],
    queryFn: ({ signal }) =>
      fetchRelatedProducts(id, currentProduct?.productType, signal),
    enabled: currentProduct !== undefined,
    retry: false,
  });

  if (productQuery.isPending) {
    return <ProductDetailsSkeleton />;
  }

  if (!currentProduct) {
    return (
      <main className="min-h-screen bg-surface-bg">
        <section
          dir="rtl"
          role="alert"
          className="mx-auto w-full max-w-[1280px] px-4 py-8 text-center text-red-600 sm:px-6 lg:px-10"
        >
          {productQuery.error
            ? getErrorMessage(productQuery.error)
            : "تعذر تحميل بيانات المنتج."}
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-surface-bg">
      <section
        dir="rtl"
        className="mx-auto w-full max-w-[1280px] px-4 py-8 sm:px-6 lg:px-10"
      >
        <div
          className={`grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12 xl:gap-16 ${
            currentProduct.kind === "single"
              ? "lg:items-start"
              : "lg:items-stretch"
          }`}
        >
          <ProductGallery
            images={currentProduct.images}
            layout={currentProduct.kind === "single" ? "single" : "stretch"}
          />
          <ProductDetailsInfo
            product={currentProduct}
            className={
              currentProduct.kind === "package" ? "lg:translate-y-1" : ""
            }
          />
        </div>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-stretch lg:gap-16">
          <ProductReviews productId={id} />
          <div>
            {relatedProductsQuery.isError ? (
              <p role="alert" className="text-right text-red-600">
                تعذر تحميل المنتجات المقترحة.
              </p>
            ) : (
              <RelatedProducts products={relatedProductsQuery.data ?? []} />
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
