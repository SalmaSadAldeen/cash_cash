"use client";

import * as React from "react";
import Image from "next/image";
import { Star } from "lucide-react";

interface TestimonialItem {
  id: number;
  author: string;
  rating: number;
  comment: string;
}

const TESTIMONIALS: TestimonialItem[] = [
  { id: 1, author: "راما الخن", rating: 3.1, comment: "تعامل راقي وجودة ممتازة" },
  { id: 2, author: "راما الخن", rating: 3.1, comment: "تعامل راقي وجودة ممتازة" },
  { id: 3, author: "راما الخن", rating: 3.1, comment: "تعامل راقي وجودة ممتازة" },
  { id: 4, author: "راما الخن", rating: 3.1, comment: "تعامل راقي وجودة ممتازة" },
];

/** صورة بنسبتها الطبيعية بدون أي قص */
function GalleryPhoto({
  src,
  alt,
  sizes,
  className,
}: {
  src: string;
  alt: string;
  sizes: string;
  className: string;
}) {
  return (
    <div className={`absolute ${className}`}>
      <Image
        src={src}
        alt={alt}
        width={0}
        height={0}
        unoptimized
        sizes={sizes}
        className="block h-auto w-full"
      />
    </div>
  );
}

export function TestimonialsSection() {
  return (
    <section
      dir="rtl"
      className="relative w-full overflow-x-clip bg-surface-bg pt-10 pb-12 text-right font-sans lg:pt-12 lg:pb-16"
    >
      <div className="mx-auto max-w-[1440px]">
        <div
          dir="ltr"
          className="flex flex-col items-center gap-8 lg:flex-row lg:items-center lg:justify-between lg:gap-0 lg:pr-16"
        >
          {/* ===== اليسار: الموجة + 3 صور ===== */}
          <div className="relative aspect-[980/515] w-full shrink-0 lg:w-[73.5%]">
            {/* الموجة */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[8%] left-0 z-0 h-[84%] w-[72%]"
            >
              <Image
                src="/images/story-wave.svg"
                alt=""
                fill
                unoptimized
                className="object-fill object-left-top"
              />
            </div>

            {/* 1. صورة اليسار (فوق) */}
            <GalleryPhoto
              src="/images/story-3.png"
              alt="خلفية مناسبة وردية وتوتية"
              sizes="(max-width: 1024px) 34vw, 335px"
              className="top-[14%] left-[4.6%] z-10 w-[34.2%] rotate-[5.5deg]"
            />

            {/* 3. صورة اليمين (الورود والكرسي) */}
            <GalleryPhoto
              src="/images/story-1.png"
              alt="تنسيق طاولة مناسبات"
              sizes="(max-width: 1024px) 35vw, 345px"
              className="top-[32%] left-[63.5%] z-20 w-[35.2%] rotate-[10deg]"
            />

            {/* 2. الصورة الوسطى (البالونات) */}
            <GalleryPhoto
              src="/images/story-2.png"
              alt="تنسيق بالونات وورود"
              sizes="(max-width: 1024px) 35vw, 345px"
              className="top-[39%] left-[26.8%] z-30 w-[35.2%] -rotate-[9deg]"
            />
          </div>

          {/* ===== اليمين: العنوان والوصف ===== */}
          <div
            dir="rtl"
            className="flex w-full flex-col items-start px-4 text-right lg:w-[24.2%] lg:px-0"
          >
            <h2 className="whitespace-nowrap text-3xl font-extrabold tracking-tight text-gray-dark-2 lg:text-[40px] lg:leading-[1.2]">
              فرحتكم بتحكي عنا
            </h2>

            <p className="mt-6 whitespace-nowrap text-base leading-[42px] text-gray lg:mt-[44px] lg:text-[19px]">
              <span className="block">صور حقيقية من أعمالنا</span>
              <span className="block pr-16 lg:pr-[130px]">
                وكلمات من زبائن جرّبونا
              </span>
            </p>
          </div>
        </div>

        {/* ===== بطاقات آراء العملاء ===== */}
        <div className="mt-8 grid grid-cols-1 gap-4 px-4 pb-4 sm:grid-cols-2 sm:px-8 lg:mt-[33px] lg:grid-cols-4 lg:gap-[31px] lg:px-16">
          {TESTIMONIALS.map((item) => (
            <article
              key={item.id}
              className="flex flex-col gap-3 rounded-[24px] bg-background px-[18px] py-[18px] text-right shadow-[0_8px_20px_-6px_rgba(0,0,0,0.15)]"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[17px] font-extrabold text-gray-dark-2 lg:text-[19px]">
                  {item.author}
                </h3>

                <div
                  dir="ltr"
                  className="flex shrink-0 items-center gap-1.5 text-base font-bold text-gray"
                >
                  <Star className="h-[22px] w-[22px] fill-amber text-amber" />
                  <span>{item.rating.toFixed(1)}</span>
                </div>
              </div>

              <p className="text-[13px] text-gray">{item.comment}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}