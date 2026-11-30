"use client";

import Link from "next/link";
import Image from "next/image";

const CONTACT_ITEMS = [
  {
    icon: "/icons/phone.svg",
    label: "011-5555",
    href: "tel:0115555",
  },
  {
    icon: "/icons/whatsapp.svg",
    label: "011-5555",
    href: "https://wa.me/963115555",
  },
  {
    icon: "/icons/instagram.svg",
    label: "kashkash",
    href: "https://instagram.com/kashkash",
  },
  {
    icon: "/icons/facebook.svg",
    label: "kashkash",
    href: "https://facebook.com/kashkash",
  },
];

export function StoreFooter() {
  return (
    <footer
      dir="rtl"
      className="w-full bg-[#391024] text-right font-sans text-[#FFFFFF]"
    >
      <div className="mx-auto flex max-w-[1440px] flex-col gap-10 px-6 py-12 sm:px-12 lg:px-32">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* العمود الأول: الشعار والشعار النصي بالنص */}
          <div className="flex w-fit flex-col items-center gap-4 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FEEBDD] p-2 shadow-2xs">
              <Image
                src="/icons/logo-kashkash.svg"
                alt="كشكش"
                width={48}
                height={40}
                unoptimized
                className="h-auto w-auto object-contain"
              />
            </div>
            <p className="text-base leading-none font-light tracking-normal text-[#FFFFFF]">
              مناسبتك من عنا بتبلش
            </p>
          </div>

          {/* العمود الثاني: روابط سريعة */}
          <div className="space-y-4">
            <h3 className="text-lg leading-none font-bold text-[#FFFFFF]">
              روابط سريعة
            </h3>
            <ul className="space-y-3 text-base leading-none font-light tracking-normal text-[#FFFFFF]">
              <li>
                <Link
                  href="/home"
                  className="transition-opacity hover:opacity-80"
                >
                  الرئيسية
                </Link>
              </li>
              <li>
                <Link
                  href="/products"
                  className="transition-opacity hover:opacity-80"
                >
                  المتجر
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="transition-opacity hover:opacity-80"
                >
                  من نحن
                </Link>
              </li>
            </ul>
          </div>

          {/* العمود الثالث: السياسات */}
          <div className="space-y-4">
            <h3 className="text-lg leading-none font-bold text-[#FFFFFF]">
              السياسات
            </h3>
            <ul className="space-y-3 text-base leading-none font-light tracking-normal text-[#FFFFFF]">
              <li>
                <Link
                  href="/privacy-policy"
                  className="transition-opacity hover:opacity-80"
                >
                  سياسة الخصوصية
                </Link>
              </li>
              <li>
                <Link
                  href="/rental-policy"
                  className="transition-opacity hover:opacity-80"
                >
                  سياسة التأجير
                </Link>
              </li>
            </ul>
          </div>

          {/* العمود الرابع: تواصل معنا */}
          <div className="space-y-4">
            <h3 className="text-lg leading-none font-bold text-[#FFFFFF]">
              تواصل معنا
            </h3>
            <ul className="space-y-3 text-base leading-none font-light tracking-normal text-[#FFFFFF]">
              {CONTACT_ITEMS.map((item) => (
                <li key={item.icon}>
                  <a
                    href={item.href}
                    target={item.href.startsWith("http") ? "_blank" : undefined}
                    rel={
                      item.href.startsWith("http")
                        ? "noopener noreferrer"
                        : undefined
                    }
                    className="inline-flex items-center gap-2.5 transition-opacity hover:opacity-80"
                  >
                    <Image
                      src={item.icon}
                      alt=""
                      width={20}
                      height={20}
                      unoptimized
                      className="h-5 w-5 shrink-0 object-contain"
                    />
                    <span dir="ltr">{item.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* سطر حقوق النشر */}
        <div className="border-t border-[#FFFFFF]/15 pt-6 text-center text-sm leading-none font-light text-[#FFFFFF]/80">
          © 2025 كشكش لتأجير ديكورات المناسبات — جميع الحقوق محفوظة
        </div>
      </div>
    </footer>
  );
}