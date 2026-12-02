"use client";

import Image from "next/image";

import { useProductGallery } from "@/features/product/hooks/useProductGallery";
import { AppButton } from "@/shared/components/ui/app-button";

type ProductGalleryProps = {
  images: string[];
  layout?: "single" | "stretch";
};

export function ProductGallery({
  images,
  layout = "single",
}: ProductGalleryProps) {
  const { activeImage, selectImage } = useProductGallery(images);
  const mainImageLayout =
    layout === "stretch"
      ? "lg:aspect-auto lg:min-h-[24rem] lg:flex-1"
      : "lg:aspect-[6/5]";

  return (
    <div className="flex h-full min-w-0 flex-col gap-3" dir="rtl">
      <div
        className={`group relative aspect-[6/5] w-full overflow-hidden rounded-2xl bg-gray-light-2 sm:aspect-[4/3] ${mainImageLayout}`}
      >
        {activeImage ? (
          <Image
            src={activeImage}
            alt={layout === "single" ? "صورة القطعة الرئيسية" : "صورة البكج الرئيسية"}
            width={800}
            height={600}
            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
            unoptimized
          />
        ) : null}
      </div>

      <div className="grid shrink-0 grid-cols-3 gap-4">
        {images.slice(1, 4).map((image, index) => {
          const imageIndex = index + 1;
          const productType = layout === "single" ? "القطعة" : "البكج";

          return (
            <AppButton
              key={`${image}-${index}`}
              type="button"
              variant="outline"
              onClick={() => selectImage(imageIndex)}
              className="group !h-auto !min-h-0 !w-full !min-w-0 !aspect-[4/3] !rounded-xl !border-0 !bg-background !p-0 hover:!bg-background active:!bg-background [&>span]:block [&>span]:h-full [&>span]:w-full"
              aria-label={`عرض صورة ${productType} ${imageIndex}`}
            >
              <Image
                src={image}
                alt={`صورة ${productType} المصغرة ${imageIndex}`}
                width={400}
                height={300}
                className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                unoptimized
              />
            </AppButton>
          );
        })}
      </div>
    </div>
  );
}