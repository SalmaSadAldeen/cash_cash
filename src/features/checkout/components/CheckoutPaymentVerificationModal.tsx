"use client";

import * as React from "react";
import { LoaderCircle, ShieldCheck, X } from "lucide-react";
import type { CheckoutPendingPayment } from "../types/checkout.types";

function formatMoney(value: string | number, currency: string) {
  const amount = Number(value);
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const unit = currency === "SYP" ? "ل.س.ج" : currency || "ل.س.ج";
  return `${safeAmount.toLocaleString("ar-SY")} ${unit}`;
}

export function CheckoutPaymentVerificationModal({
  open,
  pendingPayment,
  isVerifying,
  errorMessage,
  retryNotice,
  onVerify,
  onClose,
}: {
  open: boolean;
  pendingPayment: CheckoutPendingPayment;
  isVerifying: boolean;
  errorMessage?: string | null;
  retryNotice?: string | null;
  onVerify: () => void;
  onClose: () => void;
}) {
  React.useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[70] grid place-items-center bg-[#290517]/35 px-4 font-[\'NizarCoconKurdishRegular\',sans-serif]"
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-payment-verification-title"
        className="relative w-full max-w-[460px] rounded-[24px] border border-[#E5DCE0] bg-white p-5 text-right shadow-[0_18px_50px_rgba(41,5,23,0.18)] sm:p-6"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق التحقق من الدفع"
          className="absolute left-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-[#E5DCE0] bg-white text-[#6E6568] transition hover:border-[#803E5A] hover:text-[#803E5A]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-3 pr-1">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#803E5A]/10 text-[#803E5A]">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2
              id="checkout-payment-verification-title"
              className="text-[20px] font-bold text-[#290517]"
            >
              التحقق من الدفع بالبطاقة
            </h2>
            <p className="mt-1 text-xs text-[#6E6568]">
              الطلب #{pendingPayment.orderId}
            </p>
          </div>
        </div>

        <dl className="mt-5 grid gap-2 rounded-[16px] border border-[#E5DCE0] bg-[#FAF7F5] p-4">
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(130px,auto)] items-center gap-3 border-b border-dashed border-[#D8D0D3] pb-3">
            <dt className="text-sm text-[#6E6568]">المبلغ المدفوع</dt>
            <dd dir="ltr" className="whitespace-nowrap text-left text-[16px] font-bold tabular-nums text-[#1A1A1A]">
              {formatMoney(pendingPayment.paidAmount, pendingPayment.currency)}
            </dd>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(130px,auto)] items-center gap-3 border-b border-dashed border-[#D8D0D3] py-3">
            <dt className="text-sm text-[#6E6568]">المبلغ المتبقي</dt>
            <dd dir="ltr" className="whitespace-nowrap text-left text-[16px] font-bold tabular-nums text-[#5F123A]">
              {formatMoney(pendingPayment.remainingAmount, pendingPayment.currency)}
            </dd>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(130px,auto)] items-center gap-3 pt-2">
            <dt className="text-sm text-[#6E6568]">حالة الدفع</dt>
            <dd className="text-left text-sm font-bold text-[#803E5A]">
              {pendingPayment.paymentStatus}
            </dd>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(130px,auto)] items-center gap-3">
            <dt className="text-sm text-[#6E6568]">حالة الطلب</dt>
            <dd className="text-left text-sm font-bold text-[#1A1A1A]">
              {pendingPayment.orderStatus}
            </dd>
          </div>
        </dl>

        {retryNotice && (
          <p className="mt-3 rounded-[12px] bg-amber-50 px-3 py-2 text-xs text-amber-950">
            {retryNotice}
          </p>
        )}
        {errorMessage && (
          <p role="alert" className="mt-3 rounded-[12px] border border-danger/30 bg-danger/5 px-3 py-2 text-xs text-danger">
            {errorMessage}
          </p>
        )}

        <button
          type="button"
          onClick={onVerify}
          disabled={isVerifying}
          className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-berry px-6 text-sm font-bold text-white transition hover:bg-berry-dark-1 disabled:cursor-wait disabled:opacity-60"
        >
          {isVerifying && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />}
          <span>{isVerifying ? "جارٍ التحقق من الدفع..." : "تحقق من الدفع"}</span>
        </button>
      </section>
    </div>
  );
}
