import { Suspense } from "react";

import { ProductDetailsInfo } from "@/features/product/components/ProductDetailsInfo";
import { ProductGallery } from "@/features/product/components/ProductGallery";
import { ProductReviews } from "@/features/product/components/ProductReviews";
import { RelatedProducts } from "@/features/product/components/RelatedProducts";
import { mockReviews } from "@/features/product/api/mockReviews";
import {
  mockProducts,
  mockProduct,
  packageRelatedProducts,
  singleRelatedProducts,
} from "@/features/product/api/mockProducts";

type ProductDetailsPageProps = {
  params: Promise<{ id: string }>;
};

async function ProductDetailsContent({ params }: ProductDetailsPageProps) {
  const { id } = await params;

  const currentProduct =
    mockProducts.find((item) => String(item.id) === id) ?? mockProduct;

  return (
    <main className="min-h-screen bg-surface-bg">
      <section
        dir="rtl"
        className="mx-auto w-full max-w-[1280px] px-4 py-8 sm:px-6 lg:px-10"
      >
        {/* الصف العلوي: المعرض يميناً والتفاصيل يساراً */}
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
            className={currentProduct.kind === "package" ? "lg:translate-y-1" : ""}
          />
        </div>

        {/* الصف السفلي: مراجعات العملاء يميناً وقد يناسبك يساراً */}
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-stretch lg:gap-16">
          <ProductReviews reviews={mockReviews} />
          <RelatedProducts
            products={
              currentProduct.kind === "single"
                ? singleRelatedProducts
                : packageRelatedProducts
            }
          />
        </div>
      </section>
    </main>
  );
}

export default function ProductDetailsPage({
  params,
}: ProductDetailsPageProps) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface-bg" />}>
      <ProductDetailsContent params={params} />
    </Suspense>
  );
}