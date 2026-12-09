"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { ProductDetailsSkeleton } from "@/features/product/components/ProductDetailsSkeleton";
import { ProductDetailsInfo } from "@/features/product/components/ProductDetailsInfo";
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

  const galleryImages = useMemo(() => {
    if (!currentProduct) return [];
    const candidates = [
      ...(Array.isArray(currentProduct.images) ? currentProduct.images : []),
      currentProduct.imageUrl,
    ].filter(
      (src): src is string => typeof src === "string" && src.trim().length > 0
    );
    return Array.from(new Set(candidates));
  }, [currentProduct]);

  const [selectedImage, setSelectedImage] = useState<string | null>(null);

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

  const activeImage =
    selectedImage && galleryImages.includes(selectedImage)
      ? selectedImage
      : galleryImages[0] ?? "";
  const isSingle = currentProduct.kind === "single";

  return (
    <main className="min-h-screen bg-surface-bg">
      <section
        dir="rtl"
        className="mx-auto w-full max-w-[1280px] px-4 py-8 sm:px-6 lg:px-10"
      >
        <div
          className={`grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12 xl:gap-16 ${
            isSingle ? "lg:items-start" : "lg:items-stretch"
          }`}
        >
          <div className="flex h-full min-w-0 flex-col gap-3">
            <div
              className={`group relative aspect-[6/5] w-full overflow-hidden rounded-2xl bg-gray-light-2 sm:aspect-[4/3] ${
                isSingle
                  ? "lg:aspect-[6/5]"
                  : "lg:aspect-auto lg:min-h-[24rem] lg:flex-1"
              }`}
            >
              {activeImage ? (
                <Image
                  src={activeImage}
                  alt={
                    isSingle
                      ? "صورة القطعة الرئيسية"
                      : "صورة البكج الرئيسية"
                  }
                  width={800}
                  height={600}
                  className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                  unoptimized
                />
              ) : null}
            </div>

            {galleryImages.length > 1 ? (
              <div className="flex flex-wrap items-center gap-3">
                {galleryImages.map((imgUrl, index) => {
                  const isSelected = activeImage === imgUrl;
                  return (
                    <button
                      key={`${imgUrl}-${index}`}
                      type="button"
                      onClick={() => setSelectedImage(imgUrl)}
                      aria-label={`عرض صورة ${index + 1}`}
                      className={`relative h-20 w-24 shrink-0 overflow-hidden rounded-xl border transition ${
                        isSelected
                          ? "border-berry ring-2 ring-berry/25"
                          : "border-gray-light-2 opacity-80 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={imgUrl}
                        alt={`صورة ${index + 1}`}
                        fill
                        sizes="96px"
                        className="object-cover"
                        unoptimized
                      />
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>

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