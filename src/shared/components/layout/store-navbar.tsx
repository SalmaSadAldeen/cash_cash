"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Search, ShoppingCart, User, LogOut, Menu, X } from "lucide-react";
import { useAuthStore } from "../../../features/auth/store/use-auth-store";
import { useLogout } from "@/features/auth/hooks/use-logout";

const NAV_LINKS = [
  { href: "/", label: "الرئيسية" },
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
  const user = useAuthStore((s) => s.user);
  const { mutate: logout, isPending: isLoggingOut } = useLogout();

  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit?.(searchQuery.trim());
    setSearchOpen(false);
  };

  return (
    <header
      dir="rtl"
      className="sticky top-0 z-40 w-full border-b border-gray-light-2 bg-background font-sans"
    >
      <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-8 lg:px-16">
        {/* الشعار (يمين) */}
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <Image
            src="/icons/logo-kashkash.svg"
            alt="كشكش"
            width={64}
            height={40}
            priority
            className="h-10 w-auto object-contain"
          />
        </Link>

        {/* روابط التنقل (وسط) */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden items-center gap-12 lg:flex"
        >
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname?.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm transition-colors duration-150 ${
                  isActive
                    ? "font-bold text-berry"
                    : "font-normal text-gray-dark-2 hover:text-berry"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* الأيقونات وزر تسجيل الدخول (يسار) */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="بحث"
            className="flex h-10 w-10 items-center justify-center rounded-full text-gray-dark-2 transition-colors hover:bg-surface-tint hover:text-berry"
          >
            <Search className="h-5 w-5" />
          </button>

          <Link
            href="/cart"
            aria-label="سلة التسوق"
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-gray-dark-2 transition-colors hover:bg-surface-tint hover:text-berry"
          >
            <ShoppingCart className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -left-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-berry px-1 text-[10px] font-bold text-background">
                {cartCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/profile"
                className="inline-flex items-center gap-2 rounded-full border border-gray-light-2 px-4 py-2 text-xs font-medium text-gray-dark-2 hover:border-berry hover:text-berry"
              >
                <User className="h-3.5 w-3.5 text-berry" />
                <span className="max-w-[110px] truncate">{user.name}</span>
              </Link>
              <button
                type="button"
                disabled={isLoggingOut}
                onClick={() => logout()}
                aria-label="تسجيل الخروج"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-light-2 text-gray hover:border-danger hover:text-danger disabled:opacity-50"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden rounded-full bg-berry px-6 py-2.5 text-xs font-medium text-background transition-opacity hover:opacity-95 sm:inline-flex"
            >
              تسجيل الدخول
            </Link>
          )}

          {/* زر قائمة الموبايل */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="القائمة"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-light-2 text-gray-dark-2 lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* شريط بحث منسدل */}
      {searchOpen && (
        <div className="border-t border-gray-light-2 bg-background px-4 py-3 sm:px-8 lg:px-16">
          <form
            onSubmit={handleSearch}
            className="mx-auto flex max-w-xl items-center gap-2"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن زينة، بكج، أو ثيم..."
              className="h-11 w-full rounded-[24px] border border-gray-light-2 bg-background px-4 text-sm text-gray-dark-2 outline-none focus:border-berry"
            />
            <button
              type="submit"
              className="h-11 shrink-0 rounded-full bg-berry px-6 text-xs font-medium text-background"
            >
              بحث
            </button>
          </form>
        </div>
      )}

      {/* قائمة الموبايل */}
      {mobileMenuOpen && (
        <div className="border-t border-gray-light-2 bg-background px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 text-sm font-medium text-gray-dark-2 hover:text-berry"
              >
                {link.label}
              </Link>
            ))}

            <div className="mt-2 border-t border-gray-light-2 pt-3">
              {user ? (
                <div className="flex items-center justify-between">
                  <Link
                    href="/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-xs font-medium text-berry"
                  >
                    الملف الشخصي ({user.name})
                  </Link>
                  <button
                    type="button"
                    onClick={() => logout()}
                    className="text-xs font-medium text-danger"
                  >
                    تسجيل الخروج
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex w-full justify-center rounded-full bg-berry py-2.5 text-xs font-medium text-background"
                >
                  تسجيل الدخول
                </Link>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}