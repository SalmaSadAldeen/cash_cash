"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";

interface OccasionCardItem {
  id: string;
  label: string;
  imageUrl: string;
}

// الترتيب حسب الفيغما (RTL): الصف الأول تخرج ← خطوبة ← مولود، الصف الثاني معارض ← أعياد ميلاد ← أخرى
const OCCASIONS: OccasionCardItem[] = [
  {
    id: "graduation",
    label: "تخرج",
    imageUrl: "/images/occasion-graduation.png",
  },
  {
    id: "engagement",
    label: "خطوبة وزواج",
    imageUrl: "/images/occasion-engagement.png",
  },
  {
    id: "baby",
    label: "مولود جديد",
    imageUrl: "/images/occasion-baby.png",
  },
  {
    id: "events",
    label: "معارض وفعاليات",
    imageUrl: "/images/occasion-events.png",
  },
  {
    id: "birthday",
    label: "أعياد ميلاد",
    imageUrl: "/images/occasion-birthday.png",
  },
  {
    id: "other",
    label: "مناسبات أخرى",
    imageUrl: "/images/landing/occasion-other.png",
  },
];

export function OccasionsShowcase() {
  return (
    <section
      dir="rtl"
      className="w-full bg-surface-bg px-4 pt-8 pb-16 text-right font-sans sm:px-8 lg:px-16"
    >
      {/* Figma: 1312 × 938 — gap 64 */}
      <div className="mx-auto flex w-full max-w-[1312px] flex-col items-center gap-8 lg:gap-16">
        {/* Figma: 546 × 114 — gap 8 */}
        <div className="flex w-full max-w-[546px] flex-col items-center gap-2 text-center">
          <h2 className="text-2xl font-bold text-gray-dark-2 sm:text-3xl lg:text-[32px] lg:leading-[48px]">
            لكل مناسبة
          </h2>
          {/* Figma: 546 × 58 */}
          <p className="text-sm leading-relaxed text-gray sm:text-base lg:text-xl lg:leading-[29px]">
            تصفّح أقسامنا المتنوعة واختَر القطع اللي بتشبه ذوقك وبتضيف لمسة سحر
            لحفلتك
          </p>
        </div>

        {/* Figma: 1312 × 760 — 3 أعمدة × صفين — gap 64 */}
        <div className="grid w-full grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-8 lg:gap-16">
          {OCCASIONS.map((item) => (
            <Link
              key={item.id}
              href={`/products?category=${encodeURIComponent(item.label)}`}
              aria-label={item.label}
              // Figma: 394.67 × 348 — radius 200 200 8 8
              className="group relative aspect-[394.67/348] w-full overflow-hidden rounded-t-[200px] rounded-b-[8px] bg-surface-bg shadow-2xs transition-transform duration-200 hover:-translate-y-0.5"
            >
              <Image
                src={item.imageUrl}
                alt={item.label}
                fill
                unoptimized
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 395px"
                className="scale-[1.04] object-cover object-top transition-transform duration-300 group-hover:scale-[1.06]"
              />
              {/* اسم المناسبة فوق تدرّج غامق أسفل الكرت */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/70 to-transparent"
              />
              <span className="absolute inset-x-3 bottom-3 text-center text-base font-bold text-background lg:inset-x-4 lg:bottom-5 lg:text-2xl">
                {item.label}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}