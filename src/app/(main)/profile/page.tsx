"use client";

import { Suspense } from "react";
import { ProfileContent } from "@/features/profile/components/ProfileContent";

export default function ProfilePage() {
  return (
    <main
      dir="rtl"
      className="checkout-page-bg flex min-h-screen w-full items-center justify-center px-4 py-12 font-sans sm:px-6"
    >
      <Suspense fallback={null}>
        <ProfileContent />
      </Suspense>
    </main>
  );
}