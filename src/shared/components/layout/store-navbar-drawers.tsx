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
  const drawerRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCloseMobileMenu();
      }
    };

    const handlePointerDownOutside = (event: MouseEvent | TouchEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;

      // تجاهل الكبس على زر فتح/إغلاق القائمة في الهيدر حتى لا يعاكس الحالة
      if (target.closest("[data-mobile-menu-toggle]")) return;

      if (drawerRef.current && !drawerRef.current.contains(target)) {
        onCloseMobileMenu();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDownOutside);
    document.addEventListener("touchstart", handlePointerDownOutside);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDownOutside);
      document.removeEventListener("touchstart", handlePointerDownOutside);
    };
  }, [mobileMenuOpen, onCloseMobileMenu]);

  if (!mobileMenuOpen) return null;

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    onCloseMobileMenu();

    if (href === "#footer") {
      e.preventDefault();

      const scrollToFooter = () => {
        const footerEl = document.getElementById("footer");
        if (footerEl) {
          footerEl.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      };

      window.requestAnimationFrame(() => {
        window.setTimeout(scrollToFooter, 50);
      });
    }
  };

  return (
    <div
      ref={drawerRef}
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