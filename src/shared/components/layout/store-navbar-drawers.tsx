"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppButton } from "@/shared/components/ui/app-button";

export interface NavLinkItem {
  href: string;
  label: string;
}

export interface NavbarUser {
  name: string;
}

export interface StoreNavbarDrawersProps {
  navLinks: readonly NavLinkItem[];
  searchOpen: boolean;
  onCloseSearch: () => void;
  onSearchSubmit?: (query: string) => void;
  mobileMenuOpen: boolean;
  onCloseMobileMenu: () => void;
  user: NavbarUser | null;
  isLoggingOut: boolean;
  onLogout: () => void;
}

export function StoreNavbarDrawers({
  navLinks,
  searchOpen,
  onCloseSearch,
  onSearchSubmit,
  mobileMenuOpen,
  onCloseMobileMenu,
  user,
  isLoggingOut,
  onLogout,
}: StoreNavbarDrawersProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = React.useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit?.(searchQuery.trim());
    onCloseSearch();
  };

  return (
    <>
      {/* شريط بحث منسدل */}
      {searchOpen && (
        <div className="border-t border-gray-light-2 bg-surface-bg px-4 py-3 sm:px-8 lg:px-14">
          <form
            onSubmit={handleSearch}
            className="mx-auto flex max-w-xl items-center gap-2"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن زينة، بكج، أو ثيم..."
              className="h-11 w-full rounded-[20px] border border-gray-light-2 bg-background px-4 text-sm font-light text-gray-dark-2 outline-none focus:border-berry-dark-2"
            />
            <div className="w-24 shrink-0">
              <AppButton
                type="submit"
                className="h-11 bg-berry-dark-2 px-4 text-sm font-medium"
              >
                بحث
              </AppButton>
            </div>
          </form>
        </div>
      )}

      {/* قائمة الموبايل */}
      {mobileMenuOpen && (
        <div className="border-t border-gray-light-2 bg-surface-bg px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-3.5">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={onCloseMobileMenu}
                className="py-1 text-base leading-none font-light text-gray-dark-2 hover:text-berry-dark-2"
              >
                {link.label}
              </Link>
            ))}

            <div className="mt-2 border-t border-gray-light-2 pt-3">
              {user ? (
                <div className="flex items-center justify-between gap-2">
                  <Link
                    href="/profile"
                    onClick={onCloseMobileMenu}
                    className="text-sm font-light text-berry-dark-2"
                  >
                    الملف الشخصي ({user.name})
                  </Link>
                  <div className="w-32">
                    <AppButton
                      type="button"
                      disabled={isLoggingOut}
                      isLoading={isLoggingOut}
                      onClick={onLogout}
                      className="h-11 bg-berry-dark-2 px-3 text-sm font-medium"
                    >
                      تسجيل الخروج
                    </AppButton>
                  </div>
                </div>
              ) : (
                <AppButton
                  type="button"
                  onClick={() => {
                    onCloseMobileMenu();
                    router.push("/login");
                  }}
                  className="h-11 bg-berry-dark-2 text-sm font-medium"
                >
                  تسجيل الدخول
                </AppButton>
              )}
            </div>
          </nav>
        </div>
      )}
    </>
  );
}