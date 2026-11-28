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
      className="sticky top-0 z-40 w-full bg-surface-bg text-right font-sans"
    >
      <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between gap-4 border-b border-gray-light-2/70 px-4 sm:px-8 lg:px-14">
        {/* الشعار مع الكبسولة الخلفية (يمين) */}
        <Link
          href="/home"
          className="flex min-h-[60px] w-fit shrink-0 items-center justify-center rounded-[100px] bg-white/50 px-7 py-3"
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
          className="hidden items-center gap-10 lg:flex"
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
                className={`text-xs transition-colors duration-150 ${
                  isActive
                    ? "border-b-2 border-berry-dark-2 pb-1 font-bold text-berry-dark-2"
                    : "font-medium text-gray-dark-1 hover:text-berry-dark-2"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* الأيقونات وزر تسجيل الدخول (يسار) */}
        <div className="flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="بحث"
            className="flex h-9 w-9 items-center justify-center rounded-full text-berry-dark-2 transition-colors hover:bg-background/70"
          >
            <Image
              src="/icons/search.svg"
              alt="بحث"
              width={18}
              height={18}
              className="h-4 w-4 object-contain"
            />
          </button>

          <Link
            href="/cart"
            aria-label="سلة التسوق"
            className="relative flex h-9 w-9 items-center justify-center rounded-full text-berry-dark-2 transition-colors hover:bg-background/70"
          >
            <Image
              src="/icons/cart.svg"
              alt="سلة التسوق"
              width={18}
              height={18}
              className="h-4 w-4 object-contain"
            />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -left-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-berry-dark-2 px-1 text-[10px] font-bold text-background">
                {cartCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/profile"
                className="inline-flex items-center gap-2 rounded-full border border-gray-light-2 bg-background px-3.5 py-2 text-xs font-medium text-gray-dark-2 hover:border-berry-dark-2 hover:text-berry-dark-2"
              >
                <span className="max-w-[110px] truncate">{user.name}</span>
              </Link>
              <div className="w-28">
                <AppButton
                  type="button"
                  disabled={isLoggingOut}
                  isLoading={isLoggingOut}
                  loadingText="خروج..."
                  onClick={() => logout()}
                  className="h-10 bg-berry-dark-2 px-4 text-xs"
                >
                  تسجيل الخروج
                </AppButton>
              </div>
            </div>
          ) : (
            <div className="hidden w-32 sm:block">
              <AppButton
                type="button"
                onClick={() => router.push("/login")}
                className="h-10 bg-berry-dark-2 px-5 text-xs"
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
            className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-light-2 bg-background text-xs font-medium text-gray-dark-2 lg:hidden"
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