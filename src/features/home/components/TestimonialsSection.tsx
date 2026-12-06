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
  {
    id: 1,
    author: "راما الخن",
    rating: 4.9,
    comment: "تعامل راقي وجودة ممتازة، التنسيق طلع أحلى من الصور بكثير",
  },
  {
    id: 2,
    author: "ليان الحمصي",
    rating: 5.0,
    comment: "التزام بالوقت وتفاصيل الزينة كانت فخمة ومرتبة لحفل خطوبتي",
  },
  {
    id: 3,
    author: "سارة العلي",
    rating: 4.8,
    comment: "أفكار مبتكرة وأسعار مناسبة جداً مقارنة بجودة المواد والورود",
  },
  {
    id: 4,
    author: "نور المحمد",
    rating: 4.9,
    comment: "فريق متعاون جداً وساعدونا نختار الثيم الأنسب للمناسبة بكل ذوق",
  },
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
      className="relative w-full overflow-x-clip bg-surface-bg pt-4 pb-12 text-right font-sans lg:pt-2 lg:pb-16"
    >
      {/* الموجة ممتدة من أقصى اليسار بدون أي فراغ مع الظل المطلوب */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[12%] left-0 z-0 h-[240px] w-[86%] drop-shadow-[0_14px_30.7px_rgba(95,18,58,0.5)] sm:top-[14%] sm:h-[340px] sm:w-[74%] lg:top-[17%] lg:left-0 lg:h-[440px] lg:w-[56%]"
      >
        <Image
          src="/images/story-wave.svg"
          alt=""
          fill
          unoptimized
          className="object-fill object-left"
        />
      </div>

      {/* حبل الأعلام الملونة ممتد بالأعلى كما في المرجع */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative z-20 mx-auto w-full max-w-[1440px]"
      >
        <div className="w-full sm:ml-auto sm:w-[88%] lg:w-[82%] lg:translate-x-4">
          <Image
            src="/images/landing/bunting-flags-top.png"
            alt=""
            width={1180}
            height={220}
            unoptimized
            className="h-auto w-full object-contain object-top"
          />
        </div>
      </div>

      <div className="relative z-10 mx-auto -mt-3 max-w-[1440px] sm:-mt-8 lg:-mt-14">
        <div
          dir="ltr"
          className="flex flex-col items-center gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-0 lg:pr-12"
        >
          {/* ===== اليسار: 3 صور فوق الموجة ===== */}
          <div className="relative aspect-[980/515] w-full max-w-[780px] shrink-0 lg:w-[68%] lg:max-w-none">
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

          {/* ===== اليمين: العنوان + زخرفة Vector 1 + الوصف ===== */}
          <div
            dir="rtl"
            className="relative flex w-full max-w-[460px] flex-col items-center px-4 text-center lg:w-[29%] lg:max-w-none lg:items-start lg:px-0 lg:text-right"
          >
            <h2 className="whitespace-nowrap text-3xl font-extrabold tracking-tight text-gray-dark-2 sm:text-4xl lg:text-[42px] lg:leading-[1.2]">
              <span className="text-[#5F123A]">فرحتكم</span> بتحكي عنا
            </h2>

            {/* زخرفة الخط المنحني والوصف */}
            <div className="relative mt-3 w-full sm:mt-4">
              <div
                aria-hidden="true"
                className="pointer-events-none hidden lg:block lg:w-[340px]"
              >
                <Image
                  src="/images/landing/Vector 1.png"
                  alt=""
                  width={478}
                  height={201}
                  unoptimized
                  className="h-auto w-full object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.18)]"
                />
              </div>

              <p className="text-base leading-[34px] text-gray sm:text-lg sm:leading-[38px] lg:text-[19px]">
                <span className="block">صور حقيقية من أعمالنا</span>
                <span className="block sm:pr-8 lg:pr-24">
                  وكلمات من زبائن جرّبونا
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* ===== بطاقات آراء العملاء ===== */}
        <div className="mt-8 grid grid-cols-1 gap-4 px-4 pb-4 sm:grid-cols-2 sm:gap-5 sm:px-8 lg:mt-[33px] lg:grid-cols-4 lg:gap-[31px] lg:px-16">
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

              <p className="text-[13px] leading-relaxed text-gray">
                {item.comment}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}