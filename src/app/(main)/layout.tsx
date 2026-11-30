"use client";

import * as React from "react";
import { Suspense } from "react";
import { StoreNavbar } from "../../shared/components/layout/store-navbar";
import { StoreFooter } from "@/shared/components/layout/store-footer";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div dir="rtl" className="flex min-h-screen flex-col bg-background font-sans">
      <Suspense fallback={<div className="h-16 w-full bg-background" />}>
        <StoreNavbar />
      </Suspense>
      <main className="flex-1">{children}</main>
      <StoreFooter />
    </div>
  );
}