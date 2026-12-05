"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "../../../features/auth/store/use-auth-store";
import { AppButton } from "@/shared/components/ui/app-button";
import {
  StoreNavbarDrawers,
  type NavLinkItem,
} from "./store-navbar-drawers";

const NAV_LINKS: readonly NavLinkItem[] = [
  { href: "/home", label: "الرئيسية" },
  { href: "/products", label: "منتجاتنا" },
  { href: "/orders", label: "حجوزاتي" },
  { href: "#footer", label: "من نحن" },
  { href: "#footer", label: "تواصل معنا" },
];

const subscribeNoop = () => () => {};

export interface StoreNavbarProps {
  cartCount?: number;
}

export function StoreNavbar({ cartCount = 0 }: StoreNavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  // حالة تسجيل الدخول محفوظة بالـ localStorage (persist)، فالسيرفر ما بيعرفها.
  // منستنى لحتى يركب الكومبوننت عالمتصفح لنتجنب hydration mismatch.
  const isMounted = React.useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
  const isLoggedIn = isMounted && Boolean(isAuthenticated && user);

  // بالصفحة الرئيسية: النافبار شفاف فوق أول قسم (الهيرو) فقط
  const isHome = pathname === "/home" || pathname === "/";
  const [overHero, setOverHero] = React.useState(isHome);

  React.useEffect(() => {
    if (!isHome) return;
    const NAV_HEIGHT = 80;
    const update = () => {
      const hero = document.getElementById("home-hero");
      const heroBottom = hero ? hero.offsetTop + hero.offsetHeight : 822;
      setOverHero(window.scrollY < heroBottom - NAV_HEIGHT);
    };
    const raf = window.requestAnimationFrame(update);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [isHome]);

  const handleFooterClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const footerEl = document.getElementById("footer");
    if (footerEl) {
      e.preventDefault();
      footerEl.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header
      dir="rtl"
      className={`top-0 z-40 h-[80px] w-full text-right font-sans transition-colors duration-300 ${
        isHome ? "fixed inset-x-0" : "sticky"
      } ${
        pathname === "/checkout"
          ? "checkout-navbar"
          : isHome && overHero
            ? "bg-[#F6EBE5A6]"
            : "bg-surface-bg"
      }`}
    >
      <div className="mx-auto flex h-[80px] w-full max-w-[1440px] items-center justify-between gap-[10px] border-b border-gray-light-2/70 px-4 sm:px-8 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:px-[64px]">
        {/* الشعار بدون خلفية بيضا (يمين) */}
        <div className="flex h-[80px] items-center justify-start gap-[10px]">
          <Link
            href="/home"
            className="flex w-fit shrink-0 items-center justify-center"
          >
            <Image
              src="/icons/logo-kashkash.svg"
              alt="كشكش"
              width={72}
              height={36}
              priority
              className="h-auto w-auto object-contain"
            />
          </Link>
        </div>

        {/* روابط التنقل (وسط - width: 425, height: 21, gap: 48px) */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden items-center justify-center whitespace-nowrap lg:flex lg:h-[21px] lg:w-[425px] lg:gap-[48px]"
        >
          {NAV_LINKS.map((link) => {
            const isFooterLink = link.href === "#footer";
            const isActive = isFooterLink
              ? false
              : link.href === "/home"
                ? pathname === "/home" || pathname === "/"
                : pathname?.startsWith(link.href);

            return (
              <Link
                key={`${link.href}-${link.label}`}
                href={link.href}
                onClick={isFooterLink ? handleFooterClick : undefined}
                className={`text-base leading-[21px] tracking-normal text-[#5F123A] transition-opacity duration-150 ${
                  isActive
                    ? "font-medium opacity-100"
                    : "font-light opacity-85 hover:opacity-100"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* السلة أولاً ثم البروفايل / تسجيل الدخول (يسار - gap: 24px, width: 212) */}
        <div className="flex h-[80px] items-center justify-end gap-[24px] lg:w-[212px] lg:justify-self-end">
          <Link
            href="/cart"
            aria-label="سلة التسوق"
            className="relative flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-full text-[#5F123A] transition-colors hover:bg-background/70"
          >
            <Image
              src="/icons/cart.svg"
              alt="سلة التسوق"
              width={24}
              height={24}
              className="h-[24px] w-[24px] object-contain"
            />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -left-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#5F123A] px-1 text-[10px] font-bold text-background">
                {cartCount}
              </span>
            )}
          </Link>

          {isLoggedIn ? (
            <Link
              href="/profile"
              aria-label="الملف الشخصي"
              className="flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-full text-[#5F123A] transition-colors hover:bg-background/70"
            >
              <Image
                src="/icons/profile-icon.svg"
                alt="الملف الشخصي"
                width={24}
                height={24}
                className="h-[24px] w-[24px] object-contain"
              />
            </Link>
          ) : (
            <div className="hidden w-32 sm:block">
              <AppButton
                type="button"
                onClick={() => router.push("/login")}
                className="h-10 bg-[#5F123A] px-4 text-xs font-light hover:bg-[#5F123A]/90"
              >
                تسجيل الدخول
              </AppButton>
            </div>
          )}

          {/* زر قائمة الموبايل */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="القائمة"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gray-light-2 bg-background text-sm font-medium text-gray-dark-2 lg:hidden"
          >
            {mobileMenuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      <StoreNavbarDrawers
        navLinks={NAV_LINKS}
        mobileMenuOpen={mobileMenuOpen}
        onCloseMobileMenu={() => setMobileMenuOpen(false)}
        isLoggedIn={isLoggedIn}
      />
    </header>
  );
}