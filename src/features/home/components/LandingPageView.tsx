"use client";

import * as React from "react";
import { HeroSection } from "./HeroSection";
import { CollectionsStrip } from "./CollectionsStrip";
import { FirstBookingOffer } from "./FirstBookingOffer";
import { OccasionsShowcase } from "../components1/OccasionsShowcase";
import { CustomNameSection } from "./CustomNameSection";
import { FeaturedDecorSection } from "./FeaturedDecorSection";
import { RentalStepsSection } from "./RentalStepsSection";
import { TestimonialsSection } from "./TestimonialsSection";
import { AboutBrandSection } from "./AboutBrandSection";

export function LandingPageView() {
  return (
    <div
      dir="rtl"
      className="w-full overflow-x-clip bg-[#F6EBE5] text-right font-sans"
    >
      <HeroSection />
      <CollectionsStrip />
      <FirstBookingOffer />
      <OccasionsShowcase />
      <CustomNameSection />
      <FeaturedDecorSection />
      <RentalStepsSection />
      <TestimonialsSection />
      <AboutBrandSection />
    </div>
  );
}