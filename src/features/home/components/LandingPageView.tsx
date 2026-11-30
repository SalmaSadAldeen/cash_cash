"use client";

import * as React from "react";
import { OccasionsShowcase } from "./OccasionsShowcase";
import { FeaturedDecorSection } from "./FeaturedDecorSection";
import { TestimonialsSection } from "./TestimonialsSection";

export function LandingPageView() {
  return (
    <div dir="rtl" className="w-full bg-surface-bg text-right font-sans">
      <OccasionsShowcase />
      <FeaturedDecorSection />
      <TestimonialsSection />
    </div>
  );
}