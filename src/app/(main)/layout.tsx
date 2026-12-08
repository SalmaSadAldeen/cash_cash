"use client";

import * as React from "react";
import { Suspense, useEffect } from "react";
import { StoreNavbar } from "../../shared/components/layout/store-navbar";
import { StoreFooter } from "@/shared/components/layout/store-footer";

function ScrollToTop() {
  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, []);

  return null;
}

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div dir="rtl" className="flex min-h-screen flex-col bg-background font-sans">
      <ScrollToTop />
      <Suspense fallback={<div className="h-16 w-full bg-background" />}>
        <StoreNavbar />
      </Suspense>
      <main className="flex-1">{children}</main>
      <StoreFooter />
    </div>
  );
}