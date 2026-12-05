"use client";

import Link from "next/link";
import Image from "next/image";

const QUICK_LINKS = [
  { label: "الرئيسية", href: "/home" },
  { label: "منتجاتنا", href: "/products" },
  { label: "حجوزاتي", href: "/bookings" },
  { label: "من نحن", href: "/about" },
];

const POLICY_LINKS = [
  { label: "سياسة الخصوصية", href: "/privacy-policy" },
  { label: "سياسة التأجير", href: "/rental-policy" },
];

const textClass =
  "whitespace-nowrap text-[16px] leading-[21px] font-light text-white";

const iconClass = "h-6 w-6 shrink-0 object-contain";

export function StoreFooter() {
  return (
    <footer
      dir="rtl"
      id="footer"
      className="
        relative w-full scroll-mt-20
        overflow-hidden
        border-t-[0.5px] border-white
        bg-[#5F123A]
        font-sans text-white
      "
    >
      {/* Background decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-10"
        style={{
          backgroundImage: 'url("/images/landing/promo-50-offer.png")',
          backgroundRepeat: "repeat",
          backgroundSize: "780px auto",
          backgroundPosition: "top center",
        }}
      />

      {/* Footer container: 1440 × 336.5 */}
      <div
        className="
          relative z-10 mx-auto
          flex w-full max-w-[1440px]
          flex-col justify-between
          gap-[32px]
          px-6 py-7
          sm:px-12
          lg:h-[336.5px]
          lg:box-border
          lg:px-[128px]
          lg:pt-[32px]
          lg:pb-[24px]
        "
      >
        {/* Main Frame: 1184 × 212 */}
        <div
          dir="rtl"
          className="
            mx-auto flex w-full max-w-[1184px]
            flex-col items-center
            gap-8
            sm:flex-row sm:items-start sm:justify-between
            lg:h-[212px]
            lg:shrink-0
            lg:justify-between
            lg:gap-0
          "
        >
          {/* 1. Logo - RIGHT */}
          <div
            className="
              flex w-[212px] shrink-0
              items-center justify-center
            "
          >
            <Link
              href="/home"
              className="inline-flex items-center justify-center transition-opacity hover:opacity-90"
            >
              <Image
                src="/images/logo-light.png"
                alt="كشكش - مناسبتك من عنا بتبلش"
                width={212}
                height={212}
                unoptimized
                className="h-auto w-[212px] object-contain"
              />
            </Link>
          </div>

          {/* 2. Quick Links */}
          <section
            className="
              flex w-[90px] shrink-0
              flex-col items-end
              gap-[24px]
              lg:h-[177px]
            "
          >
            <h3 className="h-[21px] w-full text-right text-[16px] leading-[21px] font-bold">
              روابط سريعة
            </h3>

            <ul className="flex w-full flex-col items-end gap-[16px]">
              {QUICK_LINKS.map((item) => (
                <li key={item.href} className="h-[21px] w-full text-right">
                  <Link
                    href={item.href}
                    className={`${textClass} transition-opacity hover:opacity-75`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* 3. Policies */}
          <section
            className="
              flex w-[103px] shrink-0
              flex-col items-end
              gap-[24px]
              lg:h-[103px]
            "
          >
            <h3 className="h-[21px] w-full text-right text-[16px] leading-[21px] font-bold">
              السياسات
            </h3>

            <ul className="flex w-full flex-col items-end gap-[16px]">
              {POLICY_LINKS.map((item) => (
                <li key={item.href} className="h-[21px] w-full text-right">
                  <Link
                    href={item.href}
                    className={`${textClass} transition-opacity hover:opacity-75`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* 4. Contact Us - LEFT */}
          <section
            className="
              flex w-[245px] shrink-0
              flex-col items-start
              gap-[24px]
              lg:h-[167px]
            "
          >
            <h3 className="h-[21px] w-full text-right text-[16px] leading-[21px] font-bold">
              تواصل معنا
            </h3>

            <div className="flex w-full flex-col items-start gap-[16px]">
              {/* Address: icon on RIGHT */}
              <div
                dir="rtl"
                className="
                  flex min-h-[42px] w-full
                  flex-row items-start justify-start
                  gap-[12px]
                "
              >
                <Image
                  src="/icons/location-pin.svg"
                  alt=""
                  width={24}
                  height={24}
                  unoptimized
                  className={iconClass}
                />

                <span
                  className="
                    flex-1
                    text-right text-[16px]
                    leading-[21px] font-light
                    text-white
                  "
                >
                  دمشق - برامكة سانا مقابل كلية الهندسة المعمارية
                </span>
              </div>

              {/* Contact details: 2×2 grid so every 2 icons align vertically */}
              <div
                dir="rtl"
                className="
                  grid w-full
                  grid-cols-[96px_1fr]
                  gap-x-[16px] gap-y-[16px]
                "
              >
                {/* Row 1, Col 1: Phone */}
                <a
                  href="tel:0115555"
                  dir="rtl"
                  className="
                    flex h-[24px] w-full
                    items-center justify-start
                    gap-[8px]
                    transition-opacity hover:opacity-75
                  "
                >
                  <Image
                    src="/icons/phone.svg"
                    alt=""
                    width={24}
                    height={24}
                    unoptimized
                    className={iconClass}
                  />
                  <span
                    dir="ltr"
                    className="whitespace-nowrap text-right text-[16px] leading-[21px] font-light text-white"
                  >
                    011-5555
                  </span>
                </a>

                {/* Row 1, Col 2: WhatsApp */}
                <a
                  href="https://wa.me/9639885547566"
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="rtl"
                  className="
                    flex h-[24px] w-full
                    items-center justify-start
                    gap-[8px]
                    transition-opacity hover:opacity-75
                  "
                >
                  <Image
                    src="/icons/whatsapp.svg"
                    alt=""
                    width={24}
                    height={24}
                    unoptimized
                    className={iconClass}
                  />
                  <span
                    dir="ltr"
                    className="whitespace-nowrap text-right text-[16px] leading-[21px] font-light text-white"
                  >
                    09885547566
                  </span>
                </a>

                {/* Row 2, Col 1: Facebook */}
                <a
                  href="https://facebook.com/kashkash"
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="rtl"
                  className="
                    flex h-[24px] w-full
                    items-center justify-start
                    gap-[8px]
                    transition-opacity hover:opacity-75
                  "
                >
                  <Image
                    src="/icons/facebook.svg"
                    alt=""
                    width={24}
                    height={24}
                    unoptimized
                    className={iconClass}
                  />
                  <span
                    dir="ltr"
                    className="whitespace-nowrap text-right text-[16px] leading-[21px] font-light text-white"
                  >
                    kashkash
                  </span>
                </a>

                {/* Row 2, Col 2: Instagram */}
                <a
                  href="https://instagram.com/kashkash"
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="rtl"
                  className="
                    flex h-[24px] w-full
                    items-center justify-start
                    gap-[8px]
                    transition-opacity hover:opacity-75
                  "
                >
                  <Image
                    src="/icons/instagram.svg"
                    alt=""
                    width={24}
                    height={24}
                    unoptimized
                    className={iconClass}
                  />
                  <span
                    dir="ltr"
                    className="whitespace-nowrap text-right text-[16px] leading-[21px] font-light text-white"
                  >
                    kashkash
                  </span>
                </a>
              </div>
            </div>
          </section>
        </div>

        {/* Copyright */}
        <div
          className="
            mx-auto w-full max-w-[1184px]
            shrink-0
            border-t border-white/40
            pt-[16px]
            text-center
            text-[14px] leading-[21px]
            font-light text-white/90
          "
        >
          © 2025 كشكش لتأجير ديكورات المناسبات — جميع الحقوق محفوظة
        </div>
      </div>
    </footer>
  );
}