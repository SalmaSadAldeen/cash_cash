import * as React from "react";
import Link from "next/link";
import Image from "next/image";

export function FirstBookingOffer() {
  return (
    <section
      dir="rtl"
      className="w-full overflow-x-clip bg-surface-bg px-4 pt-8 pb-12 font-sans sm:px-8 lg:px-[66px]"
    >
      {/* حاوية خارجية بإطار #A56881 وسمك 2px وradius 51px على الديسكتوب */}
      <div className="mx-auto w-full max-w-[1312px] overflow-hidden rounded-[34px] border-2 border-[#A56881] opacity-100 lg:min-h-[302px] lg:rounded-[51px]">
        {/* Figma: 1308 × 298 — padding 48/64 — gap 54 — radius 48 — bg #FEEBDD */}
        <div className="relative mx-auto flex h-full w-full max-w-[1308px] flex-col items-center justify-center gap-8 overflow-hidden rounded-[32px] bg-[#FEEBDD] px-6 py-8 sm:px-12 lg:h-[298px] lg:flex-row lg:justify-between lg:gap-[54px] lg:rounded-[48px] lg:px-[64px] lg:py-[48px]">
          {/* خلفية الكونفيتي — Crop + 25% opacity */}
          <Image
            src="/images/landing/promo-50-offer.png"
            alt=""
            aria-hidden="true"
            fill
            unoptimized
            sizes="(max-width: 1308px) 100vw, 1308px"
            className="pointer-events-none object-cover opacity-25"
          />

          {/* اليمين — Figma: 702 × 152 — gap 12 */}
          <div className="relative z-10 flex w-full flex-col gap-3 text-right lg:w-[702px]">
            <h2 className="text-3xl font-bold text-berry-dark-2 lg:text-[44px] lg:leading-[1.3]">
              أول كشكشة إلنا سوا
            </h2>
            <p className="text-base font-bold text-berry lg:text-[22px] lg:leading-[1.5]">
              مناسبتك الأولى مع كَشكِش إلها معاملة خاصة
            </p>
            <p className="text-sm text-gray-dark-1 lg:text-xl lg:leading-[1.6]">
              جرب خدماتنا لأول مرة واستفيد من عرض 50% على اول حجز الك
            </p>
          </div>

          {/* اليسار — Figma: 407 × 298 */}
          <div className="relative z-10 flex shrink-0 flex-col items-center gap-2 lg:-my-12 lg:h-[298px] lg:w-[407px] lg:pt-5">
            {/* Figma: 50% — Nizar Cocon Kurdish Bold 200px — line-height 100% */}
            <span
              dir="ltr"
              className="text-center text-[96px] leading-none font-bold text-berry sm:text-[140px] lg:text-[200px]"
            >
              50%
            </span>

            {/* Figma: 338 × 61 — gap 24 */}
            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 lg:h-[61px] lg:w-[338px] lg:flex-nowrap">
              <span className="text-lg font-bold whitespace-nowrap text-berry-dark-2 sm:text-xl lg:text-[26px]">
                خصم على أول حجز
              </span>
              <Link
                href="/products"
                className="flex h-[45px] shrink-0 items-center rounded-full bg-berry-dark-2 px-6 text-sm font-bold whitespace-nowrap text-background transition-colors hover:bg-berry"
              >
                احجز زينتك
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}