"use client";

import * as React from "react";
import { OccasionsShowcase } from "./occasions-showcase";
import { FeaturedDecorSection } from "./featured-decor-section";
import { TestimonialsSection } from "./testimonials-section";

export function LandingPageView() {
  return (
    <div dir="rtl" className="w-full bg-surface-bg text-right font-sans">
      <OccasionsShowcase />
      <FeaturedDecorSection />
      <TestimonialsSection />
    </div>
  );
}