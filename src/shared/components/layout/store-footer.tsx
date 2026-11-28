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
      className="w-full bg-[#391024] bg-berry-dark-2 font-sans text-background"
    >
      <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-6 py-12 sm:px-12 lg:px-32">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* العمود الأول: الشعار والشعار النصي */}
          <div className="flex flex-col items-start gap-3">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-surface-bg p-2 shadow-2xs">
              <Image
                src="/icons/logo-kashkash.svg"
                alt="كشكش"
                width={48}
                height={40}
                unoptimized
                className="h-auto w-auto object-contain"
              />
            </div>
            <p className="text-xs text-background/85">مناسبتك من عنا بتبلش</p>
          </div>

          {/* العمود الثاني: روابط سريعة */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-background">روابط سريعة</h3>
            <ul className="space-y-2 text-xs text-background/80">
              <li>
                <Link href="/home" className="hover:text-background">
                  الرئيسية
                </Link>
              </li>
              <li>
                <Link href="/products" className="hover:text-background">
                  المتجر
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-background">
                  من نحن
                </Link>
              </li>
            </ul>
          </div>

          {/* العمود الثالث: السياسات */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-background">السياسات</h3>
            <ul className="space-y-2 text-xs text-background/80">
              <li>
                <Link href="/privacy-policy" className="hover:text-background">
                  سياسة الخصوصية
                </Link>
              </li>
              <li>
                <Link href="/rental-policy" className="hover:text-background">
                  سياسة التأجير
                </Link>
              </li>
            </ul>
          </div>

          {/* العمود الرابع: تواصل معنا */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-background">تواصل معنا</h3>
            <ul className="space-y-2.5 text-xs text-background/80">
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
                    className="inline-flex items-center gap-2 hover:text-background"
                  >
                    <Image
                      src={item.icon}
                      alt=""
                      width={16}
                      height={16}
                      unoptimized
                      className="h-4 w-4 shrink-0 object-contain"
                    />
                    <span dir="ltr">{item.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* سطر حقوق النشر */}
        <div className="border-t border-background/15 pt-6 text-center text-[11px] text-background/75">
          © 2025 كشكش لتأجير ديكورات المناسبات — جميع الحقوق محفوظة
        </div>
      </div>
    </footer>
  );
}