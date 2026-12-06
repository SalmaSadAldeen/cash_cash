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
  {
    id: "s1",
    imageUrl: "/images/landing/hero-backdrop.png",
    alt: "تنسيق مناسبة فاخر",
  },
  {
    id: "s2",
    imageUrl: "/images/landing/hero-backdrop.png",
    alt: "تنسيق مناسبة فاخر",
  },
  {
    id: "s3",
    imageUrl: "/images/landing/hero-backdrop.png",
    alt: "تنسيق مناسبة فاخر",
  },
  {
    id: "s4",
    imageUrl: "/images/landing/hero-backdrop.png",
    alt: "تنسيق مناسبة فاخر",
  },
  {
    id: "s5",
    imageUrl: "/images/landing/hero-backdrop.png",
    alt: "تنسيق مناسبة فاخر",
  },
];

const AUTOPLAY_MS = 6000;

export function HeroSection() {
  const [active, setActive] = React.useState(0);
  const [prevIndex, setPrevIndex] = React.useState<number | null>(null);

  const goToSlide = React.useCallback((nextIndex: number) => {
    setActive((current) => {
      const normalized =
        ((nextIndex % HERO_SLIDES.length) + HERO_SLIDES.length) %
        HERO_SLIDES.length;
      if (normalized === current) return current;
      setPrevIndex(current);
      return normalized;
    });
  }, []);

  React.useEffect(() => {
    if (HERO_SLIDES.length < 2) return;
    const timer = window.setInterval(() => {
      goToSlide(active + 1);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [active, goToSlide]);

  return (
    // Figma: Rectangle 17 — 1441 × 822
    <section
      id="home-hero"
      dir="rtl"
      className="relative h-[520px] w-full overflow-hidden bg-transparent font-sans sm:h-[640px] lg:h-[822px]"
    >
      {/* صور السلايدات */}
      {HERO_SLIDES.map((slide, idx) => {
        const isCurrent = idx === active;
        const isPrevious = idx === prevIndex && !isCurrent;

        return (
          <div
            key={slide.id}
            aria-hidden={!isCurrent}
            className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ease-in-out ${
              isCurrent
                ? "z-10 opacity-100"
                : isPrevious
                  ? "z-0 opacity-100"
                  : "z-0 opacity-0"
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
        );
      })}

      {/* Figma: box-shadow: inset 640px 6px 112.7px 26px rgba(0, 0, 0, 0.5) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 shadow-[inset_320px_3px_56px_13px_rgba(0,0,0,0.5)] lg:shadow-[inset_640px_6px_112.7px_26px_rgba(0,0,0,0.5)]"
      />

      {/* Figma: بلوك المحتوى 780 × 231 — gap 42 */}
      <div className="absolute inset-x-0 bottom-[68px] z-30 flex flex-col items-center gap-6 px-4 text-center lg:bottom-[78px] lg:right-auto lg:left-[48px] lg:w-[780px] lg:gap-[36px] lg:px-0">
        <div className="flex flex-col items-center">
          <h1 className="text-4xl font-extrabold text-white drop-shadow-sm sm:text-5xl lg:text-[64px] lg:leading-[1.18]">
            كَش كِش
          </h1>
          <p className="mt-2 text-2xl font-bold text-white drop-shadow-sm sm:text-3xl lg:text-[42px] lg:leading-[1.25]">
            مناسبتك من عنا <span className="text-[#E5A93C]">بتبلّش</span>
          </p>
        </div>

        {/* Figma: الأزرار — gap 33 */}
        <div className="flex h-12 items-center gap-4 lg:gap-[33px]">
          <Link
            href="/products"
            className="flex h-[48px] min-w-[132px] items-center justify-center rounded-full border-2 border-[#5F123A] bg-white px-5 text-sm font-bold whitespace-nowrap text-[#5F123A] shadow-md transition-colors hover:bg-[#F6EBE5]"
          >
            تصفح المنتجات
          </Link>
          <Link
            href="/login"
            className="flex h-[48px] min-w-[132px] items-center justify-center rounded-full bg-[#5F123A] px-5 text-sm font-bold whitespace-nowrap text-white shadow-md transition-colors hover:bg-[#490C2C]"
          >
            تسجيل الدخول
          </Link>
        </div>
      </div>

      {/* Figma: النقاط — نشطة 48px، الباقي 18px، gap 18px */}
      {HERO_SLIDES.length > 1 && (
        <div
          dir="ltr"
          className="absolute bottom-5 left-1/2 z-30 flex h-[18px] -translate-x-1/2 items-center gap-[18px] lg:bottom-[28px]"
        >
          {HERO_SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => goToSlide(idx)}
              aria-label={`الشريحة ${idx + 1}`}
              aria-current={idx === active}
              className={`h-[14px] rounded-full transition-all duration-300 lg:h-[16px] ${
                idx === active
                  ? "w-[44px] bg-[#E5A93C] lg:w-[48px]"
                  : "w-[14px] bg-white/90 lg:w-[16px]"
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}