"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useAuthStore } from "../../../features/auth/store/use-auth-store";
import { useCart } from "@/features/cart/hooks/use-cart";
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

export function StoreNavbar({ cartCount }: StoreNavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { totalQuantity } = useCart();

  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [cartBump, setCartBump] = React.useState(false);
  const prevCountRef = React.useRef<number | null>(null);

  const isMounted = React.useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
  const isLoggedIn = isMounted && Boolean(isAuthenticated && user);
  const displayCartCount = isMounted ? (cartCount ?? totalQuantity) : 0;

  // تشغيل هزة السلة تلقائياً عند إضافة أو تعديل عناصر السلة
  React.useEffect(() => {
    if (!isMounted) return;
    if (
      prevCountRef.current !== null &&
      prevCountRef.current !== displayCartCount &&
      displayCartCount > 0
    ) {
      setCartBump(true);
      const timer = window.setTimeout(() => setCartBump(false), 650);
      prevCountRef.current = displayCartCount;
      return () => window.clearTimeout(timer);
    }
    prevCountRef.current = displayCartCount;
  }, [displayCartCount, isMounted]);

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
        isHome ? "fixed inset-x-0" : "sticky border-b border-[#D8D8D8]"
      } ${
        pathname === "/checkout"
          ? "checkout-navbar border-b border-[#D8D8D8]"
          : isHome && overHero
            ? "bg-[#F6EBE5A6] backdrop-blur-[12px]"
            : "border-b border-[#D8D8D8] bg-surface-bg"
      }`}
    >
      <style jsx global>{`
        @keyframes kashkash-cart-wiggle {
          0% {
            transform: scale(1) rotate(0deg);
          }
          18% {
            transform: scale(1.18) rotate(-14deg);
          }
          36% {
            transform: scale(1.18) rotate(12deg);
          }
          54% {
            transform: scale(1.12) rotate(-8deg);
          }
          72% {
            transform: scale(1.06) rotate(5deg);
          }
          100% {
            transform: scale(1) rotate(0deg);
          }
        }

        @keyframes kashkash-badge-pop {
          0% {
            transform: scale(0.6);
          }
          55% {
            transform: scale(1.28);
          }
          100% {
            transform: scale(1);
          }
        }

        .animate-cart-wiggle {
          animation: kashkash-cart-wiggle 0.65s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .group:hover .hover-cart-wiggle {
          animation: kashkash-cart-wiggle 0.65s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .animate-badge-pop {
          animation: kashkash-badge-pop 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
      `}</style>

      <div className="mx-auto flex h-full w-full max-w-[1440px] items-center justify-between gap-[10px] px-4 py-3 sm:px-8 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:px-[64px]">
        {/* الشعار (يمين) */}
        <div className="flex h-full items-center justify-start gap-[10px]">
          <Link
            href="/home"
            className="flex w-fit shrink-0 items-center justify-center transition-transform duration-300 hover:scale-[1.03]"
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

        {/* روابط التنقل (وسط) */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden items-center justify-center whitespace-nowrap lg:flex lg:h-[21px] lg:gap-[48px]"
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
                aria-current={isActive ? "page" : undefined}
                className={`relative flex flex-col items-center text-[16px] leading-[21px] tracking-normal transition-all duration-200 hover:-translate-y-0.5 ${
                  isActive
                    ? "font-medium text-[#5F123A]"
                    : "font-light text-[#1A1A1A] hover:text-[#5F123A]"
                }`}
              >
                <span>{link.label}</span>
                {isActive && !(isHome && overHero) && (
                  <span
                    aria-hidden="true"
                    className="absolute top-[25px] h-[2px] w-full rounded-full bg-[#5F123A]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* السلة مع موشن الهزة ثم البروفايل / تسجيل الدخول (يسار) */}
        <div className="flex h-full items-center justify-end gap-[20px] lg:justify-self-end">
          <Link
            href="/cart"
            aria-label="سلة التسوق"
            onMouseEnter={() => {
              if (!cartBump) {
                setCartBump(true);
                window.setTimeout(() => setCartBump(false), 650);
              }
            }}
            className="group relative flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full text-[#1A1A1A] transition-colors hover:bg-white/50"
          >
            <span
              className={`inline-flex items-center justify-center ${
                cartBump ? "animate-cart-wiggle" : "hover-cart-wiggle"
              }`}
            >
              <Image
                src="/icons/cart.svg"
                alt="سلة التسوق"
                width={24}
                height={24}
                className="h-[22px] w-[22px] object-contain"
              />
            </span>
            {displayCartCount > 0 && (
              <span
                key={displayCartCount}
                className="animate-badge-pop absolute -top-1 -left-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#5F123A] px-1 text-[10px] font-bold text-white shadow-sm"
              >
                {displayCartCount}
              </span>
            )}
          </Link>

          {isLoggedIn ? (
            <Link
              href="/profile"
              aria-label="الملف الشخصي"
              className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full text-[#5F123A] transition-transform duration-200 hover:scale-105 hover:bg-white/50"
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
            <div className="hidden sm:block">
              <AppButton
                type="button"
                onClick={() => router.push("/login")}
                className="h-[44px] min-w-[116px] rounded-[24px] bg-[#5F123A] px-4 py-2 text-[15px] leading-[21px] font-bold whitespace-nowrap text-white transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#490C2C] active:scale-95"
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
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#D8D8D8] bg-white/75 text-[#5F123A] transition-colors hover:border-[#5F123A] hover:bg-white lg:hidden"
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
    </header>
  );
}