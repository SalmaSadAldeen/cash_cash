"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";

interface OccasionCardItem {
  id: string;
  label: string;
  imageUrl: string;
}

const OCCASIONS: OccasionCardItem[] = [
  {
    id: "engagement",
    label: "خطوبة وزواج",
    imageUrl: "/images/occasion-engagement.png",
  },
  {
    id: "birthday",
    label: "أعياد ميلاد",
    imageUrl: "/images/occasion-birthday.png",
  },
  {
    id: "baby",
    label: "مولود جديد",
    imageUrl: "/images/occasion-baby.png",
  },
  {
    id: "graduation",
    label: "تخرج",
    imageUrl: "/images/occasion-graduation.png",
  },
  {
    id: "events",
    label: "معارض وفعاليات",
    imageUrl: "/images/occasion-events.png",
  },
  {
    id: "other",
    label: "مناسبات أخرى",
    imageUrl: "/images/occasion-other.png",
  },
];

export function OccasionsShowcase() {
  return (
    <section
      dir="rtl"
      className="w-full bg-surface-bg px-4 pt-8 pb-12 text-right font-sans sm:px-8 lg:px-14"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-gray-dark-2 sm:text-3xl">
            لكل مناسبة
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-gray sm:text-base">
            تصفح أقسامنا المتنوعة واختر القطع التي بتشبه ذوقك وبتضيف لمسة سحر
            لحفلتك
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {OCCASIONS.map((item) => (
            <Link
              key={item.id}
              href={`/products?category=${encodeURIComponent(item.label)}`}
              aria-label={item.label}
              className="group relative aspect-[3/4] w-full overflow-hidden rounded-t-full rounded-b-[20px] bg-surface-bg shadow-2xs transition-transform duration-200 hover:-translate-y-0.5"
            >
              <Image
                src={item.imageUrl}
                alt={item.label}
                fill
                unoptimized
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 17vw"
                className="scale-[1.04] object-cover object-top transition-transform duration-300 group-hover:scale-[1.06]"
              />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}