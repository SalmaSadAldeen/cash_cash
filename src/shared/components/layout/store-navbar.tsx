"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "../../../features/auth/store/use-auth-store";
import { useLogout } from "@/features/auth/hooks/use-logout";
import { AppButton } from "@/shared/components/ui/app-button";
import {
  StoreNavbarDrawers,
  type NavLinkItem,
} from "./store-navbar-drawers";

const NAV_LINKS: readonly NavLinkItem[] = [
  { href: "/home", label: "الرئيسية" },
  { href: "/products", label: "منتجاتنا" },
  { href: "/orders", label: "حجوزاتي" },
  { href: "/about", label: "من نحن" },
  { href: "/contact", label: "تواصل معنا" },
];

export interface StoreNavbarProps {
  onSearchSubmit?: (query: string) => void;
  cartCount?: number;
}

export function StoreNavbar({
  onSearchSubmit,
  cartCount = 0,
}: StoreNavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const { mutate: logout, isPending: isLoggingOut } = useLogout();

  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);

  return (
    <header
      dir="rtl"
      className={`sticky top-0 z-40 w-full text-right font-sans ${pathname === "/checkout" ? "checkout-navbar" : "bg-surface-bg"}`}
    >
      <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between gap-4 border-b border-gray-light-2/70 px-4 sm:px-8 lg:grid lg:grid-cols-3 lg:px-14">
        {/* الشعار مع الكبسولة الخلفية (يمين) */}
        <div className="flex items-center justify-start">
          <Link
            href="/home"
            className="flex min-h-[56px] w-fit shrink-0 items-center justify-center rounded-[100px] bg-white/50 px-7 py-2.5"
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

        {/* روابط التنقل (وسط تماماً - نفس اللون #5F123A، بدون خط، والنشط أتقل شوي) */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden items-center justify-center gap-9 whitespace-nowrap lg:flex"
        >
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === "/home"
                ? pathname === "/home" || pathname === "/"
                : pathname?.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-base leading-none tracking-normal text-[#5F123A] transition-opacity duration-150 ${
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

        {/* الأيقونات وزر تسجيل الدخول (يسار) */}
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="بحث"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#5F123A] transition-colors hover:bg-background/70"
          >
            <Image
              src="/icons/search.svg"
              alt="بحث"
              width={20}
              height={20}
              className="h-5 w-5 object-contain"
            />
          </button>

          <Link
            href="/cart"
            aria-label="سلة التسوق"
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#5F123A] transition-colors hover:bg-background/70"
          >
            <Image
              src="/icons/cart.svg"
              alt="سلة التسوق"
              width={20}
              height={20}
              className="h-5 w-5 object-contain"
            />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -left-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#5F123A] px-1 text-[10px] font-bold text-background">
                {cartCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="hidden items-center gap-2.5 sm:flex">
              <Link
                href="/profile"
                className="inline-flex items-center gap-2 rounded-full border border-gray-light-2 bg-background px-4 py-2 text-sm font-light text-gray-dark-2 transition-colors hover:border-[#5F123A] hover:text-[#5F123A]"
              >
                <span className="max-w-[110px] truncate">{user.name}</span>
              </Link>
              <div className="w-32">
                <AppButton
                  type="button"
                  disabled={isLoggingOut}
                  isLoading={isLoggingOut}
                  loadingText="خروج..."
                  onClick={() => logout()}
                  className="h-10 bg-[#5F123A] px-4 text-sm font-light hover:bg-[#5F123A]/90"
                >
                  تسجيل الخروج
                </AppButton>
              </div>
            </div>
          ) : (
            <div className="hidden w-36 sm:block">
              <AppButton
                type="button"
                onClick={() => router.push("/login")}
                className="h-10 bg-[#5F123A] px-5 text-sm font-light hover:bg-[#5F123A]/90"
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
            className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-light-2 bg-background text-sm font-medium text-gray-dark-2 lg:hidden"
          >
            {mobileMenuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      <StoreNavbarDrawers
        navLinks={NAV_LINKS}
        searchOpen={searchOpen}
        onCloseSearch={() => setSearchOpen(false)}
        onSearchSubmit={onSearchSubmit}
        mobileMenuOpen={mobileMenuOpen}
        onCloseMobileMenu={() => setMobileMenuOpen(false)}
        user={user}
        isLoggingOut={isLoggingOut}
        onLogout={() => logout()}
      />
    </header>
  );
}
