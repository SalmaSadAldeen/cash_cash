"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Sparkles, X } from "lucide-react";
import { useAuthStore } from "../../../features/auth/store/use-auth-store";
import { useCart } from "@/features/cart/hooks/use-cart";
import { AppButton } from "@/shared/components/ui/app-button";
import { useAssistantCatalog } from "../../../features/assistant/use-assistant-catalog";
import { OccasionAssistantDrawer } from "../../../features/assistant/OccasionAssistantDrawer";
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

export function StoreNavbar({ cartCount }: StoreNavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { totalQuantity } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [assistantOpen, setAssistantOpen] = React.useState(false);
  const { catalogProducts } = useAssistantCatalog(assistantOpen);

  // بيانات الدخول والسلة محفوظة بالمتصفح، فمنستنى الـ mount لنتجنب hydration mismatch
  const isMounted = React.useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
  const isLoggedIn = isMounted && Boolean(isAuthenticated && user);
  const displayCartCount = isMounted ? (cartCount ?? totalQuantity) : 0;

  // بالهوم: النافبار شفاف فوق الهيرو بس
  const isHome = pathname === "/home" || pathname === "/";
  const [overHero, setOverHero] = React.useState(isHome);

  React.useEffect(() => {
    if (!isHome) return;
    const update = () => {
      const hero = document.getElementById("home-hero");
      const heroBottom = hero ? hero.offsetTop + hero.offsetHeight : 822;
      setOverHero(window.scrollY < heroBottom - 80);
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

  const transparent = isHome && overHero;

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
      className={`top-0 z-40 h-20 w-full text-right font-sans transition-colors duration-300 ${
        isHome ? "fixed inset-x-0" : "sticky"
      } ${
        transparent
          ? "bg-[rgba(246,235,229,0.8)] backdrop-blur-[10px]"
          : "border-b border-[#E5DDD7] bg-[#FCF8F5]"
      } ${pathname === "/checkout" ? "checkout-navbar" : ""}`}
    >
      <div className="mx-auto flex h-full w-full max-w-360 items-center justify-between gap-2.5 px-4 py-3 sm:px-8 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:px-16">
        {/* الشعار (يمين) */}
        <Link
          href="/home"
          className="flex w-fit shrink-0 items-center transition-transform duration-300 hover:scale-[1.03]"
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

        {/* روابط التنقل (وسط) */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden items-center justify-center whitespace-nowrap lg:flex lg:h-5.25 lg:gap-12"
        >
          {NAV_LINKS.map((link) => {
            const isFooterLink = link.href === "#footer";
            const isActive =
              !isFooterLink &&
              (link.href === "/home"
                ? isHome
                : Boolean(pathname?.startsWith(link.href)));

            return (
              <Link
                key={`${link.href}-${link.label}`}
                href={link.href}
                onClick={isFooterLink ? handleFooterClick : undefined}
                aria-current={isActive ? "page" : undefined}
                className={`relative text-[16px] leading-5.25 transition-all duration-200 hover:-translate-y-0.5 ${
                  isActive
                    ? "font-medium text-[#5F123A]"
                    : "font-light text-[#1A1A1A] hover:text-[#5F123A]"
                }`}
              >
                {link.label}
                {/* خط التاب الأكتف بالحالة العادية بس */}
                {isActive && !transparent && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-6.25 h-0.5 rounded-full bg-[#5F123A]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* المساعد الذكي ثم السلة ثم البروفايل / تسجيل الدخول على نفس الاستقامة (يسار) */}
        <div className="flex h-full items-center justify-end gap-5 lg:justify-self-end">
          <button
            type="button"
            onClick={() => setAssistantOpen(true)}
            aria-label="المساعد الذكي"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-[#E5DDD7] bg-white/80 px-3 text-[13px] font-medium whitespace-nowrap text-[#5F123A] transition-colors hover:border-[#5F123A] hover:bg-white"
          >
            <Sparkles className="h-4 w-4 text-[#5F123A]" aria-hidden="true" />
            <span className="hidden md:inline">المساعد</span>
          </button>

          <Link
            href="/cart"
            aria-label="سلة التسوق"
            className="group relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-white/60"
          >
            <span
              key={displayCartCount}
              className={`flex h-5 w-5 items-center justify-center group-hover:animate-[cart-wiggle_0.65s_cubic-bezier(0.34,1.56,0.64,1)] ${
                displayCartCount > 0
                  ? "animate-[cart-wiggle_0.65s_cubic-bezier(0.34,1.56,0.64,1)]"
                  : ""
              }`}
            >
              <Image
                src="/icons/cart.svg"
                alt=""
                width={20}
                height={20}
                className="h-5 w-5 object-contain"
              />
            </span>

            {displayCartCount > 0 && (
              <span
                key={`badge-${displayCartCount}`}
                className={`animate-[badge-pop_0.45s_cubic-bezier(0.34,1.56,0.64,1)] absolute -top-1 -left-1 flex h-4.25 min-w-4.25 items-center justify-center rounded-full bg-[#5F123A] px-1 text-[9.5px] leading-none font-bold text-white ring-2 ${
                  transparent ? "ring-checkout-bg" : "ring-[#FCF8F5]"
                }`}
              >
                {displayCartCount}
              </span>
            )}
          </Link>

          {isLoggedIn ? (
            <Link
              href="/profile"
              aria-label="الملف الشخصي"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-transform duration-200 hover:scale-105 hover:bg-white/60"
            >
              <span className="flex h-5 w-5 items-center justify-center">
                <Image
                  src="/icons/profile-icon.svg"
                  alt=""
                  width={20}
                  height={20}
                  className="h-5 w-5 object-contain"
                />
              </span>
            </Link>
          ) : (
            <div className="hidden sm:block">
              <AppButton
                type="button"
                onClick={() => router.push("/login")}
                className="h-11 min-w-29 rounded-3xl bg-[#5F123A] px-4 py-2 text-[15px] leading-5.25 font-bold whitespace-nowrap text-white transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#490C2C] active:scale-95"
              >
                تسجيل الدخول
              </AppButton>
            </div>
          )}

          {/* زر قائمة الموبايل */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "إغلاق القائمة" : "فتح القائمة"}
            aria-expanded={mobileMenuOpen}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E5DDD7] bg-white/80 text-[#5F123A] transition-colors hover:border-[#5F123A] hover:bg-white lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <StoreNavbarDrawers
        navLinks={NAV_LINKS}
        mobileMenuOpen={mobileMenuOpen}
        onCloseMobileMenu={() => setMobileMenuOpen(false)}
        isLoggedIn={isLoggedIn}
      />

      <OccasionAssistantDrawer
        open={assistantOpen}
        onClose={() => setAssistantOpen(false)}
        products={catalogProducts}
      />
    </header>
  );
}