"use client";

import Image from "next/image";

import { useProductGallery } from "@/features/product/hooks/useProductGallery";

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
            alt="صورة الثيم الرئيسية"
            width={800}
            height={600}
            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
            unoptimized
          />
        ) : null}
      </div>

      <div className="grid shrink-0 grid-cols-3 gap-4">
        {images.slice(0, 3).map((image, index) => (
          <button
            key={`${image}-${index}`}
            type="button"
            onClick={() => selectImage(index)}
            className="group aspect-[4/3] overflow-hidden rounded-xl bg-background"
            aria-label={`عرض الصورة ${index + 1}`}
          >
            <Image
              src={image}
              alt={`صورة مصغرة ${index + 1}`}
              width={400}
              height={300}
              className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
              unoptimized
            />
          </button>
        ))}
      </div>
    </div>
  );
}