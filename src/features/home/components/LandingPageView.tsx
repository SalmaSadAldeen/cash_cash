"use client";

import * as React from "react";
import { HeroSection } from "./HeroSection";
import { CollectionsStrip } from "./CollectionsStrip";
import { FirstBookingOffer } from "./FirstBookingOffer";
import { OccasionsShowcase } from "./OccasionsShowcase";
import { CustomNameSection } from "./CustomNameSection";
import { FeaturedDecorSection } from "./FeaturedDecorSection";
import { RentalStepsSection } from "./RentalStepsSection";
import { TestimonialsSection } from "./TestimonialsSection";
import { AboutBrandSection } from "./AboutBrandSection";
import { RevealSection } from "./RevealSection";

export function LandingPageView() {
  return (
    <div
      dir="rtl"
      className="w-full overflow-x-clip bg-[#F6EBE5] text-right font-sans"
    >
      <HeroSection />
      {/* الهيرو بيبين فوراً بدون حركة، وباقي الأقسام بتطلع بسلاسة وقت توصليلها */}
      <RevealSection>
        <CollectionsStrip />
      </RevealSection>
      <RevealSection>
        <FirstBookingOffer />
      </RevealSection>
      <RevealSection>
        <OccasionsShowcase />
      </RevealSection>
      <RevealSection>
        <CustomNameSection />
      </RevealSection>
      <RevealSection>
        <FeaturedDecorSection />
      </RevealSection>
      <RevealSection>
        <RentalStepsSection />
      </RevealSection>
      <RevealSection>
        <TestimonialsSection />
      </RevealSection>
      <RevealSection>
        <AboutBrandSection />
      </RevealSection>
    </div>
  );
}