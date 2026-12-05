"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppButton } from "@/shared/components/ui/app-button";

export interface NavLinkItem {
  href: string;
  label: string;
}

export interface StoreNavbarDrawersProps {
  navLinks: readonly NavLinkItem[];
  mobileMenuOpen: boolean;
  onCloseMobileMenu: () => void;
  isLoggedIn: boolean;
}

export function StoreNavbarDrawers({
  navLinks,
  mobileMenuOpen,
  onCloseMobileMenu,
  isLoggedIn,
}: StoreNavbarDrawersProps) {
  const router = useRouter();

  if (!mobileMenuOpen) return null;

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (href === "#footer") {
      e.preventDefault();
      onCloseMobileMenu();

      const scrollToFooter = () => {
        const footerEl = document.getElementById("footer");
        if (footerEl) {
          footerEl.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      };

      window.requestAnimationFrame(() => {
        window.setTimeout(scrollToFooter, 50);
      });
      return;
    }

    onCloseMobileMenu();
  };

  return (
    <div
      dir="rtl"
      className="border-t border-gray-light-2/70 bg-surface-bg px-4 py-4 text-right font-sans lg:hidden"
    >
      <nav aria-label="قائمة الموبايل" className="flex flex-col gap-3">
        {navLinks.map((link) => (
          <Link
            key={`${link.href}-${link.label}`}
            href={link.href}
            onClick={(e) => handleLinkClick(e, link.href)}
            className="rounded-xl px-3 py-2 text-base leading-none font-light text-gray-dark-2 transition-colors hover:bg-background/70 hover:font-medium hover:text-berry"
          >
            {link.label}
          </Link>
        ))}

        {!isLoggedIn && (
          <div className="mt-2 border-t border-gray-light-2/70 pt-3">
            <AppButton
              type="button"
              onClick={() => {
                onCloseMobileMenu();
                router.push("/login");
              }}
              className="h-11 bg-berry text-sm font-light hover:bg-berry-dark-2"
            >
              تسجيل الدخول
            </AppButton>
          </div>
        )}
      </nav>
    </div>
  );
}