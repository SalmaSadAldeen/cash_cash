import type * as React from "react";
import { StoreNavbar } from "@/shared/components/layout/store-navbar";
import { StoreFooter } from "@/shared/components/layout/store-footer";

export default function LandingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      dir="rtl"
      className="flex min-h-screen flex-col bg-surface-bg text-right font-sans"
    >
      
      <main className="flex-1">{children}</main>
      <StoreFooter />
    </div>
  );
}