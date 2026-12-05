"use client";

import * as React from "react";
import { OccasionsShowcase } from "./OccasionsShowcase";
import { FeaturedDecorSection } from "../components/FeaturedDecorSection";
import { TestimonialsSection } from "../components/TestimonialsSection";

export function LandingPageView() {
  return (
    <div
      dir="rtl"
      className="h-auto min-h-fit w-full overflow-x-clip bg-[#F6EBE5] text-right font-sans"
    >
      <OccasionsShowcase />
      <FeaturedDecorSection />
      <TestimonialsSection />
    </div>
  );
}