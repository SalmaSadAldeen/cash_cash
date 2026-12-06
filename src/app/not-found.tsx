import Link from "next/link";
import { StoreNavbar } from "@/shared/components/layout/store-navbar"; // عدّلي المسار حسب مكان StoreNavbar عندك
import { AppButton } from "@/shared/components/ui/app-button";

export default function NotFound() {
  return (
    <div dir="rtl" className="min-h-screen bg-[#F6EBE5] text-right font-sans">
      <StoreNavbar />

      <main className="mx-auto flex min-h-[calc(100vh-80px)] max-w-[1440px] flex-col items-center justify-center px-4 py-16 text-center">
        <p className="text-sm font-medium text-[#5F123A]/75">404</p>
        <h1 className="mt-2 text-2xl font-semibold text-[#5F123A] sm:text-3xl">
          الصفحة غير موجودة
        </h1>
        <p className="mt-3 max-w-md text-sm leading-6 text-[#5F123A]/80 sm:text-base">
          الرابط الذي حاولت الوصول إليه غير متوفر أو تم نقله. يمكنك العودة إلى
          صفحة المنتجات وتصفح التشكيلة المتاحة.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link href="/products">
            <AppButton className="h-11 rounded-[24px] bg-[#5F123A] px-6 text-sm font-normal hover:bg-[#5F123A]/90">
              العودة إلى المنتجات
            </AppButton>
          </Link>
        </div>
      </main>
    </div>
  );
}