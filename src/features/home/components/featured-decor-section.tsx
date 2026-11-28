"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  LandingProductCard,
  type LandingCardItem,
} from "./landing-product-card";

const DEFAULT_COLORS = [
  "#c8a2a6",
  "#f9dbad",
  "#fcb43e",
  "#803e5a",
  "#5f123a",
  "#391024",
];

const LANDING_FEATURED_ITEMS: LandingCardItem[] = [
  {
    id: 1,
    name: "اسم الزينة هنا",
    imageUrl: "/images/featured-decor.svg",
    price: "200.00",
    rating: 4.7,
    kind: "single",
    colors: DEFAULT_COLORS,
  },
  {
    id: 2,
    name: "اسم الزينة هنا",
    imageUrl: "/images/featured-decor.svg",
    price: "200.00",
    rating: 4.7,
    kind: "single",
    colors: DEFAULT_COLORS,
  },
  {
    id: 3,
    name: "اسم الزينة هنا",
    imageUrl: "/images/featured-decor.svg",
    price: "200.00",
    rating: 4.7,
    kind: "package",
    maxGuests: 40,
    colors: DEFAULT_COLORS,
  },
  {
    id: 4,
    name: "اسم الزينة هنا",
    imageUrl: "/images/featured-decor.svg",
    price: "200.00",
    rating: 4.7,
    kind: "single",
    colors: DEFAULT_COLORS,
  },
  {
    id: 5,
    name: "اسم الزينة هنا",
    imageUrl: "/images/featured-decor.svg",
    price: "200.00",
    rating: 4.7,
    kind: "single",
    colors: DEFAULT_COLORS,
  },
  {
    id: 6,
    name: "اسم الزينة هنا",
    imageUrl: "/images/featured-decor.svg",
    price: "200.00",
    rating: 4.7,
    kind: "package",
    maxGuests: 40,
    colors: DEFAULT_COLORS,
  },
];

export function FeaturedDecorSection() {
  return (
    <section
      dir="rtl"
      className="w-full bg-surface-bg px-4 py-10 text-right font-sans sm:px-8 lg:px-14"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* الهيدر العلوي: العنوان والوصف يمين + زر اكتشف كل الزينة يسار */}
        <div className="mb-6 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-extrabold tracking-tight text-gray-dark-2 sm:text-2xl">
              اخترناها إلك
            </h2>
            <p className="text-xs text-gray sm:text-sm">
              بكجات وقطع زينة بتعطي مناسبتك لمسة مميزة
            </p>
          </div>

          <Link
            href="/products"
            className="group inline-flex shrink-0 items-center gap-2.5 rounded-full border border-berry-dark-2 bg-background px-5 py-2.5 text-xs font-medium text-berry-dark-2 shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-colors hover:bg-berry-dark-2 hover:text-background sm:text-sm"
          >
            <span>اكتشف كل الزينة</span>
            <ArrowLeft className="h-4 w-4 text-berry-dark-2 transition-transform group-hover:-translate-x-0.5 group-hover:text-background" />
          </Link>
        </div>

        {/* شبكة الكروت الست */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
          {LANDING_FEATURED_ITEMS.map((item) => (
            <LandingProductCard key={item.id} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}