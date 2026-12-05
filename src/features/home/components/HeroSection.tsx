"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";

interface HeroSlide {
  id: string;
  imageUrl: string;
  alt: string;
}

// TODO: استبدال صور السلايدات 2-5 بالصور النهائية عند توفرها
const HERO_SLIDES: HeroSlide[] = [
  { id: "s1", imageUrl: "/images/landing/hero-backdrop.png", alt: "تنسيق مناسبة فاخر" },
  { id: "s2", imageUrl: "/images/landing/hero-backdrop.png", alt: "تنسيق مناسبة فاخر" },
  { id: "s3", imageUrl: "/images/landing/hero-backdrop.png", alt: "تنسيق مناسبة فاخر" },
  { id: "s4", imageUrl: "/images/landing/hero-backdrop.png", alt: "تنسيق مناسبة فاخر" },
  { id: "s5", imageUrl: "/images/landing/hero-backdrop.png", alt: "تنسيق مناسبة فاخر" },
];

const AUTOPLAY_MS = 6000;

export function HeroSection() {
  const [active, setActive] = React.useState(0);

  React.useEffect(() => {
    if (HERO_SLIDES.length < 2) return;
    const timer = window.setInterval(
      () => setActive((i) => (i + 1) % HERO_SLIDES.length),
      AUTOPLAY_MS,
    );
    return () => window.clearInterval(timer);
  }, [active]);

  return (
    // Figma: 1441 × 822
    <section
      id="home-hero"
      dir="rtl"
      className="relative h-[520px] w-full overflow-hidden bg-berry-dark-2 font-sans sm:h-[640px] lg:h-[822px]"
    >
      {/* صور السلايدات */}
      {HERO_SLIDES.map((slide, idx) => (
        <div
          key={slide.id}
          aria-hidden={idx !== active}
          className={`absolute inset-0 transition-opacity duration-700 ${
            idx === active ? "opacity-100" : "opacity-0"
          }`}
        >
          <Image
            src={slide.imageUrl}
            alt={slide.alt}
            fill
            unoptimized
            priority={idx === 0}
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>
      ))}

      {/* Figma: box-shadow: 640px 6px 112.7px 26px #00000080 inset */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 shadow-[inset_320px_6px_112.7px_26px_#00000080] lg:shadow-[inset_640px_6px_112.7px_26px_#00000080]"
      />

      {/* Figma: بلوك المحتوى 780 × 231 — gap 42 */}
      <div className="absolute inset-x-0 bottom-[72px] flex flex-col items-center gap-8 px-4 text-center lg:right-auto lg:left-0 lg:w-[780px] lg:gap-[42px] lg:px-0">
        <div className="flex flex-col items-center">
          <h1 className="text-4xl font-extrabold text-background sm:text-5xl lg:text-[64px] lg:leading-[1.2]">
            كَش كِش
          </h1>
          <p className="mt-2 text-2xl font-bold text-background sm:text-3xl lg:text-[44px] lg:leading-[1.3]">
            مناسبتك من عنا <span className="text-amber">بتبلّش</span>
          </p>
        </div>

        {/* Figma: الأزرار 265 × 48 — gap 33 */}
        <div className="flex h-12 items-center gap-5 lg:gap-[33px]">
          <Link
            href="/products"
            className="flex h-12 items-center rounded-full border-2 border-berry bg-background px-4 text-sm font-bold whitespace-nowrap text-berry shadow-md transition-colors hover:bg-surface-tint"
          >
            تصفح المنتجات
          </Link>
          <Link
            href="/login"
            className="flex h-12 items-center rounded-full bg-berry px-4 text-sm font-bold whitespace-nowrap text-background shadow-md transition-colors hover:bg-berry-dark-1"
          >
            تسجيل الدخول
          </Link>
        </div>
      </div>

      {/* Figma: النقاط 192 × 18 — gap 18 (النشطة 48، الباقي 18) */}
      {HERO_SLIDES.length > 1 && (
        <div
          dir="ltr"
          className="absolute bottom-6 left-1/2 flex h-[18px] -translate-x-1/2 items-center gap-[18px] lg:bottom-[29px]"
        >
          {HERO_SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setActive(idx)}
              aria-label={`الشريحة ${idx + 1}`}
              aria-current={idx === active}
              className={`h-[18px] rounded-full transition-all duration-300 ${
                idx === active ? "w-12 bg-amber" : "w-[18px] bg-background"
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}