import { ProductDetailsInfo } from "@/features/product/components/ProductDetailsInfo";
import { ProductGallery } from "@/features/product/components/ProductGallery";
import { ProductReviews } from "@/features/product/components/ProductReviews";
import { RelatedProducts } from "@/features/product/components/RelatedProducts";
import {
  fetchProductDetails,
  fetchProductReviews,
} from "@/features/product/api/product.api";
import { mockReviews } from "@/features/product/api/mockReviews";
import {
  packageRelatedProducts,
  singleRelatedProducts,
} from "@/features/product/api/mockProducts";

type ProductDetailsContentProps = {
  params: Promise<{ id: string }>;
};

export async function ProductDetailsContent({
  params,
}: ProductDetailsContentProps) {
  const { id } = await params;

  const [currentProduct, reviews] = await Promise.all([
    fetchProductDetails(id),
    fetchProductReviews(id, mockReviews),
  ]);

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
            className={currentProduct.kind === "package" ? "lg:translate-y-1" : ""}
          />
        </div>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-stretch lg:gap-16">
          <ProductReviews productId={currentProduct.id} reviews={reviews} />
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