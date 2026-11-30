"use client";

import { Check } from "lucide-react";
import Link from "next/link";

export function CheckoutSuccessModal({
  open,
  orderId,
  isPreview = false,
  onClose,
}: {
  open: boolean;
  orderId?: number;
  isPreview?: boolean;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/25 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-success-title"
        className="relative w-full max-w-xl overflow-hidden rounded-[30px] border border-border bg-[#F6EBE5] px-7 py-10 text-center shadow-2xl sm:px-14 sm:py-12"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[url('/images/checkout-bg.png')] bg-cover bg-center bg-no-repeat opacity-80"
        />

        <div className="relative z-10">
          <div className="mx-auto mb-7 grid h-20 w-20 place-items-center rounded-full border-[3px] border-success bg-white/75 text-success">
            <Check className="h-12 w-12" strokeWidth={2} aria-hidden="true" />
          </div>

          <h2
            id="checkout-success-title"
            className="text-2xl font-bold text-berry-dark-2 sm:text-3xl"
          >
            تم حجز زينتك بنجاح
          </h2>

          <p className="mx-auto mt-4 max-w-md font-['NizarCoconKurdishRegular'] text-sm font-light leading-7 text-gray-dark-1">
            {isPreview
              ? `هذه معاينة تجريبية للحجز${orderId ? ` رقم ${orderId}` : ""}؛ لم يتم إرسال طلب إلى الخادم. استلمنا طلبك وتفاصيل الحجز بنجاح، وفريق «كشكش» بدأ بتجهيز القطع لموعدك المحدد. يمكنك متابعة حالة حجزك وتفاصيل الفاتورة في أي وقت من قسم «حجوزاتي».`
              : `استلمنا طلبك${orderId ? ` رقم ${orderId}` : ""} وتفاصيل الحجز بنجاح، وفريق «كشكش» بدأ بتجهيز القطع لموعدك المحدد. يمكنك متابعة حالة حجزك وتفاصيل الفاتورة في أي وقت من قسم «حجوزاتي».`}
          </p>

          <Link
            href="/profile"
            className="mt-7 inline-flex min-w-48 justify-center rounded-[100px] bg-berry px-7 py-3 text-sm font-bold text-white transition hover:bg-berry-dark-1"
          >
            حجوزاتي
          </Link>
        </div>
      </section>
    </div>
  );
}