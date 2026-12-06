"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";

interface HeroSlide {
  id: string;
  imageUrl: string;
  alt: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "s1",
    imageUrl: "/images/landing/hero-backdrop2.jpg",
    alt: "تنسيق مناسبة فاخر",
  },
  {
    id: "s2",
    imageUrl: "/images/landing/hero-backdrop3.jpg",
    alt: "تنسيق مناسبة فاخر",
  },
  {
    id: "s3",
    imageUrl: "/images/landing/backdrop4.jpg",
    alt: "تنسيق مناسبة فاخر",
  },
  {
    id: "s4",
    imageUrl: "/images/landing/hero-backdrop5.png",
    alt: "تنسيق مناسبة فاخر",
  },
  {
    id: "s5",
    imageUrl: "/images/landing/hero-backdrop.png",
    alt: "تنسيق مناسبة فاخر",
  },
];

const AUTOPLAY_MS = 2000;

export function HeroSection() {
  const [active, setActive] = useState(0);
  const [prevIndex, setPrevIndex] = useState<number | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  const goToSlide = useCallback(
    (nextIndex: number) => {
      const normalized =
        ((nextIndex % HERO_SLIDES.length) + HERO_SLIDES.length) %
        HERO_SLIDES.length;

      if (normalized === active) return;
      setPrevIndex(active);
      setActive(normalized);
    },
    [active]
  );

  useEffect(() => {
    if (HERO_SLIDES.length < 2 || isPaused) return;

    const timer = window.setInterval(() => {
      goToSlide(active + 1);
    }, AUTOPLAY_MS);

    return () => window.clearInterval(timer);
  }, [active, goToSlide, isPaused]);

  return (
    <section
      id="home-hero"
      dir="rtl"
      aria-label="معرض صور كَش كِش"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative h-[520px] w-full overflow-hidden bg-[#1A0D14] font-sans sm:h-[640px] lg:h-[822px]"
    >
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

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-black/70 via-black/35 to-black/20"
      />

      <div className="absolute inset-x-0 bottom-[68px] z-30 flex flex-col items-center gap-6 px-4 text-center lg:bottom-[78px] lg:right-auto lg:left-[48px] lg:w-[780px] lg:gap-[36px] lg:px-0">
        <div className="flex flex-col items-center">
          <h1 className="text-4xl font-extrabold text-white drop-shadow-sm sm:text-5xl lg:text-[64px] lg:leading-[1.18]">
            كَش كِش
          </h1>
          <p className="mt-2 text-2xl font-bold text-white drop-shadow-sm sm:text-3xl lg:text-[42px] lg:leading-[1.25]">
            مناسبتك من عنا <span className="text-[#E5A93C]">بتبلّش</span>
          </p>
        </div>

        <div className="flex h-12 items-center gap-4 lg:gap-[33px]">
          <Link
            href="/products"
            className="flex h-12 min-w-[132px] items-center justify-center rounded-full border-2 border-[#5F123A] bg-white px-5 text-sm font-bold whitespace-nowrap text-[#5F123A] shadow-md transition-colors hover:bg-[#F6EBE5]"
          >
            تصفح المنتجات
          </Link>
          <Link
            href="/login"
            className="flex h-12 min-w-[132px] items-center justify-center rounded-full bg-[#5F123A] px-5 text-sm font-bold whitespace-nowrap text-white shadow-md transition-colors hover:bg-[#490C2C]"
          >
            تسجيل الدخول
          </Link>
        </div>
      </div>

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
              aria-pressed={idx === active}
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