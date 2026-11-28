"use client";

import Link from "next/link";
import { AppButton } from "@/shared/components/ui/app-button";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-6 py-16 text-center font-sans text-gray-dark-2">
      <div className="w-full max-w-md space-y-5">
        <h1 className="text-3xl font-bold text-berry">cash_cash</h1>
        <p className="text-sm text-gray">
          منصة تصفح وطلب ثيمات وتنسيقات المناسبات.
        </p>
        <div className="flex flex-col gap-3 pt-2 sm:flex-row">
          <Link href="/login" className="w-full">
            <AppButton type="button">تسجيل الدخول</AppButton>
          </Link>
          <Link href="/register" className="w-full">
            <AppButton type="button" variant="outline">
              إنشاء حساب
            </AppButton>
          </Link>
        </div>
      </div>
    </main>
  );
}