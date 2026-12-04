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

export function StoreFooter() {
  return (
    <footer
      dir="rtl"
      className="relative w-full overflow-x-clip border-t-[0.5px] border-white bg-[#5F123A] font-sans text-white"
    >
      {/* نمط الكونفيتي والشرائط الخلفية بلون خفيف جداً لا يطغى على الخلفية */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-10"
        style={{
          backgroundImage: `url("/images/landing/promo-50-offer.png")`,
          backgroundRepeat: "repeat",
          backgroundSize: "780px auto",
          backgroundPosition: "top center",
        }}
      />

      <div className="relative z-10 mx-auto flex max-w-[1440px] flex-col justify-between gap-7 px-6 pt-7 pb-6 sm:px-12 lg:min-h-[336.5px] lg:px-[128px] lg:pt-[32px] lg:pb-[24px]">
        {/* الصف الرئيسي */}
        <div className="mx-auto flex w-full max-w-[1184px] flex-col items-center justify-between gap-8 sm:flex-row sm:flex-wrap sm:items-start lg:h-[212px] lg:flex-nowrap lg:gap-6">
          {/* 1. الشعار */}
          <div className="flex w-[212px] shrink-0 flex-col items-center justify-center text-center">
            <Link
              href="/home"
              className="inline-flex flex-col items-center transition-opacity hover:opacity-90"
            >
              <Image
                src="/images/logo-light.png"
                alt="كشكش - مناسبتك من عنا بتبلش"
                width={212}
                height={212}
                unoptimized
                className="h-auto w-[165px] object-contain sm:w-[190px] lg:w-[212px]"
              />
            </Link>
          </div>

          {/* 2. روابط سريعة */}
          <div className="flex flex-col items-center gap-3 text-center sm:items-start sm:text-right">
            <h3 className="text-base font-bold text-white lg:text-[18px]">
              روابط سريعة
            </h3>
            <ul className="space-y-2.5 text-sm font-light text-white/95 lg:text-[15px]">
              {QUICK_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="transition-opacity hover:opacity-75"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 3. السياسات */}
          <div className="flex flex-col items-center gap-3 text-center sm:items-start sm:text-right">
            <h3 className="text-base font-bold text-white lg:text-[18px]">
              السياسات
            </h3>
            <ul className="space-y-3 text-sm font-light text-white/95 lg:text-[15px]">
              {POLICY_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="transition-opacity hover:opacity-75"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 4. تواصل معنا */}
          <div className="flex flex-col items-center gap-3 text-center sm:items-start sm:text-right">
            <h3 className="text-base font-bold text-white lg:text-[18px]">
              تواصل معنا
            </h3>

            <div className="flex flex-col items-center gap-3 text-xs font-light text-white/95 sm:items-start sm:text-sm lg:text-[13.5px]">
              {/* العنوان */}
              <div className="inline-flex items-start justify-center gap-2 sm:justify-start">
                <Image
                  src="/icons/location-pin.svg"
                  alt=""
                  width={18}
                  height={18}
                  unoptimized
                  className="mt-0.5 h-4 w-4 shrink-0 object-contain"
                />
                <span className="max-w-[235px] leading-snug">
                  دمشق - برامكة ساحة مقابل كلية الهندسة المعمارية
                </span>
              </div>

              {/* الصف الأول: هاتف + واتساب */}
              <div className="flex flex-wrap items-center justify-center gap-5 sm:justify-start lg:gap-6">
                <a
                  href="tel:0115555"
                  className="inline-flex items-center gap-1.5 transition-opacity hover:opacity-75"
                >
                  <span dir="ltr">011-5555</span>
                  <Image
                    src="/icons/phone.svg"
                    alt=""
                    width={18}
                    height={18}
                    unoptimized
                    className="h-4 w-4 shrink-0 object-contain"
                  />
                </a>

                <a
                  href="https://wa.me/9639885547566"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-opacity hover:opacity-75"
                >
                  <span dir="ltr">09885547566</span>
                  <Image
                    src="/icons/whatsapp.svg"
                    alt=""
                    width={18}
                    height={18}
                    unoptimized
                    className="h-4 w-4 shrink-0 object-contain"
                  />
                </a>
              </div>

              {/* الصف الثاني: فيسبوك + انستغرام */}
              <div className="flex flex-wrap items-center justify-center gap-7 sm:justify-start lg:gap-9">
                <a
                  href="https://facebook.com/kashkash"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-opacity hover:opacity-75"
                >
                  <span dir="ltr">kashkash</span>
                  <Image
                    src="/icons/facebook.svg"
                    alt=""
                    width={18}
                    height={18}
                    unoptimized
                    className="h-4 w-4 shrink-0 object-contain"
                  />
                </a>

                <a
                  href="https://instagram.com/kashkash"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-opacity hover:opacity-75"
                >
                  <span dir="ltr">kashkash</span>
                  <Image
                    src="/icons/instagram.svg"
                    alt=""
                    width={18}
                    height={18}
                    unoptimized
                    className="h-4 w-4 shrink-0 object-contain"
                  />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* سطر حقوق النشر */}
        <div className="mx-auto w-full max-w-[1184px] border-t border-white/40 pt-4 text-center text-xs font-light text-white/90 sm:text-sm">
          © 2025 كشكش لتأجير ديكورات المناسبات — جميع الحقوق محفوظة
        </div>
      </div>
    </footer>
  );
}