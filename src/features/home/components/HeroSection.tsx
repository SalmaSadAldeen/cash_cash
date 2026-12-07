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

  const goToSlide = useCallback((nextIndex: number) => {
    setActive((current) => {
      const normalized =
        ((nextIndex % HERO_SLIDES.length) + HERO_SLIDES.length) %
        HERO_SLIDES.length;

      if (normalized === current) return current;
      setPrevIndex(current);
      return normalized;
    });
  }, []);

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
      className="relative h-130 w-full overflow-hidden bg-[#1A0D14] font-sans sm:h-160 lg:h-205.5"
    >
      {HERO_SLIDES.map((slide, idx) => {
        const isCurrent = idx === active;
        const isPrevious = idx === prevIndex && !isCurrent;

        const layerClass = isCurrent
          ? "z-10 opacity-100 transition-opacity duration-700 ease-in-out"
          : isPrevious
            ? "z-[5] opacity-100 transition-none"
            : "z-0 opacity-0 transition-none";

        return (
          <div
            key={slide.id}
            aria-hidden={!isCurrent}
            className={`pointer-events-none absolute inset-0 ${layerClass}`}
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
        className="pointer-events-none absolute inset-0 z-20 bg-linear-to-t from-black/70 via-black/35 to-black/20"
      />

      <div className="absolute inset-x-0 bottom-17 z-30 flex flex-col items-center gap-6 px-4 text-center lg:right-auto lg:bottom-19.5 lg:left-12 lg:w-195 lg:gap-9 lg:px-0">
        <div className="flex flex-col items-center">
          <h1 className="text-4xl font-extrabold text-white drop-shadow-sm sm:text-5xl lg:text-[64px] lg:leading-[1.18]">
            كَش كِش
          </h1>
          <p className="mt-2 text-2xl font-bold text-white drop-shadow-sm sm:text-3xl lg:text-[42px] lg:leading-tight">
            مناسبتك من عنا <span className="text-[#E5A93C]">بتبلّش</span>
          </p>
        </div>

        <div className="flex h-12 items-center gap-4 lg:gap-8.25">
          <Link
            href="/products"
            className="flex h-12 min-w-33 items-center justify-center rounded-full border-2 border-[#5F123A] bg-white px-5 text-sm font-bold whitespace-nowrap text-[#5F123A] shadow-md transition-colors hover:bg-checkout-bg"
          >
            تصفح المنتجات
          </Link>
          <Link
            href="/login"
            className="flex h-12 min-w-33 items-center justify-center rounded-full bg-[#5F123A] px-5 text-sm font-bold whitespace-nowrap text-white shadow-md transition-colors hover:bg-[#490C2C]"
          >
            تسجيل الدخول
          </Link>
        </div>
      </div>

      {HERO_SLIDES.length > 1 && (
        <div
          dir="ltr"
          className="absolute bottom-5 left-1/2 z-30 flex h-4.5 -translate-x-1/2 items-center gap-4.5 lg:bottom-7"
        >
          {HERO_SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => goToSlide(idx)}
              aria-label={`الشريحة ${idx + 1}`}
              aria-pressed={idx === active}
              className={`h-3.5 rounded-full transition-all duration-300 lg:h-4 ${
                idx === active
                  ? "w-11 bg-[#E5A93C] lg:w-12"
                  : "w-3.5 bg-white/90 lg:w-4"
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}