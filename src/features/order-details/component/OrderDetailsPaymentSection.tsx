"use client";

import { Info } from "lucide-react";
import type { OrderDetailsPaymentSectionProps } from "../types/order-details.types";

const BANNER_BASE_CLASS =
  "flex min-h-[42.6px] w-full max-w-[444px] items-center justify-between rounded-[24px] px-[12px] py-[10px] font-sans text-[16px] font-bold leading-none";

const PINK_BANNER_CLASS = `${BANNER_BASE_CLASS} border-[0.8px] border-t-[#EFCAD8] border-x-transparent border-b-transparent bg-[#FDF2F6] text-[#5F123A]`;

const AMBER_BANNER_CLASS = `${BANNER_BASE_CLASS} border-[0.8px] border-t-[#FED7AA] border-x-transparent border-b-transparent bg-[#FFF3E0] text-[#B45309]`;

const GREEN_BANNER_CLASS =
  "flex min-h-[42.6px] w-full max-w-[444px] items-center justify-center rounded-[24px] border-[0.8px] border-t-[#BBF7D0] border-x-transparent border-b-transparent bg-[#F0FDF4] px-[12px] py-[10px] font-sans text-[16px] font-bold leading-none text-[#15803D]";

const LABEL_LIGHT_CLASS =
  "font-sans text-[16px] font-light leading-none text-[#474747]";

const VALUE_BOLD_CLASS =
  "font-sans text-[16px] font-bold leading-none text-[var(--color-gray-dark-2)]";

export function OrderDetailsPaymentSection({
  lifecycleStatus,
  paidAmountFormatted,
  remainingAmountFormatted,
  returnDueFormatted,
  refundAmountFormatted,
  totalPaidFormatted,
  cancelledAtText,
  whatsappHref,
  canCancelOrder,
  isCancelling,
  onCancelOrder,
}: OrderDetailsPaymentSectionProps) {
  return (
    <div className="mt-5 border-t border-[var(--color-gray-light-2)] pt-4">
      <h3 className="font-sans text-[20px] font-bold leading-none text-[#23161D]">
        الدفع
      </h3>

      {lifecycleStatus === "preparing" ? (
        <>
          <dl className="mt-3.5 space-y-2.5">
            <div className="flex min-h-[21px] w-full max-w-[444px] items-center justify-between gap-4">
              <dt className={LABEL_LIGHT_CLASS}>المدفوع (50%)</dt>
              <dd className={VALUE_BOLD_CLASS}>{paidAmountFormatted}</dd>
            </div>

            <div className="flex min-h-[21px] w-full max-w-[444px] items-center justify-between gap-4">
              <dt className={LABEL_LIGHT_CLASS}>المتبقي عند الإرجاع</dt>
              <dd className={VALUE_BOLD_CLASS}>{remainingAmountFormatted}</dd>
            </div>
          </dl>

          <div className="mt-3 flex items-center justify-end gap-1.5 text-xs text-[var(--color-danger)]">
            <span>قد تضاف رسوم عند وجود أضرار</span>
            <Info className="h-3.5 w-3.5 shrink-0" />
          </div>

          {canCancelOrder ? (
            <div className="mt-5">
              <button
                type="button"
                disabled={isCancelling}
                onClick={onCancelOrder}
                className="w-full rounded-full border border-[var(--color-berry)] bg-transparent px-4 py-2.5 text-xs font-bold text-[var(--color-berry)] transition-colors hover:bg-[var(--color-berry)]/5 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
              >
                {isCancelling ? "جاري إلغاء الحجز..." : "إلغاء الحجز"}
              </button>
            </div>
          ) : null}
        </>
      ) : null}

      {lifecycleStatus === "delivered" ? (
        <>
          <dl className="mt-3.5 space-y-2.5">
            <div className="flex min-h-[21px] w-full max-w-[444px] items-center justify-between gap-4">
              <dt className={LABEL_LIGHT_CLASS}>المدفوع</dt>
              <dd className={VALUE_BOLD_CLASS}>{paidAmountFormatted}</dd>
            </div>
          </dl>

          <div className={`mt-3 ${AMBER_BANNER_CLASS}`}>
            <span>المستحق عند الإرجاع</span>
            <span>{returnDueFormatted}</span>
          </div>

          <p className="mt-2.5 text-right font-sans text-xs text-[var(--color-gray-dark-1)]">
            تُدفع الدفعة المتبقية عند إرجاع القطع
          </p>

          <div className="mt-5 flex items-center justify-between border-t border-[var(--color-gray-light-2)] pt-4 text-xs">
            <span className="text-[var(--color-gray-dark-1)]">
              للاستفسار تواصل معنا
            </span>
            <a
              href={whatsappHref}
              target={whatsappHref !== "#" ? "_blank" : undefined}
              rel={whatsappHref !== "#" ? "noreferrer" : undefined}
              className="font-bold text-[#16A34A] hover:underline"
            >
              واتساب
            </a>
          </div>
        </>
      ) : null}

      {lifecycleStatus === "completed" ? (
        <>
          <dl className="mt-3.5 space-y-2.5">
            <div className="flex min-h-[21px] w-full max-w-[444px] items-center justify-between gap-4">
              <dt className={LABEL_LIGHT_CLASS}>المدفوع</dt>
              <dd className={VALUE_BOLD_CLASS}>{paidAmountFormatted}</dd>
            </div>

            <div className="flex min-h-[21px] w-full max-w-[444px] items-center justify-between gap-4">
              <dt className={LABEL_LIGHT_CLASS}>دفعة الإرجاع</dt>
              <dd className={VALUE_BOLD_CLASS}>{returnDueFormatted}</dd>
            </div>
          </dl>

          <div className={`mt-3 ${PINK_BANNER_CLASS}`}>
            <span>إجمالي ما دفعته</span>
            <span>{totalPaidFormatted}</span>
          </div>

          <div className={`mt-2.5 ${GREEN_BANNER_CLASS}`}>
            تم دفع كامل المبلغ
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-[var(--color-gray-light-2)] pt-4 text-xs">
            <span className="text-[var(--color-gray-dark-1)]">
              للاستفسار تواصل معنا
            </span>
            <a
              href={whatsappHref}
              target={whatsappHref !== "#" ? "_blank" : undefined}
              rel={whatsappHref !== "#" ? "noreferrer" : undefined}
              className="font-bold text-[#16A34A] hover:underline"
            >
              واتساب
            </a>
          </div>
        </>
      ) : null}

      {lifecycleStatus === "cancelled" ? (
        <>
          <dl className="mt-3.5 space-y-2.5">
            <div className="flex min-h-[21px] w-full max-w-[444px] items-center justify-between gap-4">
              <dt className={LABEL_LIGHT_CLASS}>المدفوع</dt>
              <dd className={VALUE_BOLD_CLASS}>{paidAmountFormatted}</dd>
            </div>
          </dl>

          <div className={`mt-3 ${PINK_BANNER_CLASS}`}>
            <span>المبلغ المسترجع</span>
            <span>{refundAmountFormatted}</span>
          </div>

          <p className="mt-2.5 text-right font-sans text-xs text-[var(--color-gray-dark-1)]">
            تم الإلغاء بتاريخ {cancelledAtText}
          </p>

          <div className="mt-3 rounded-[24px] border-[0.8px] border-t-[#E5E7EB] border-x-transparent border-b-transparent bg-[#F3F4F6] px-[12px] py-[10px] text-center font-sans text-xs font-semibold text-[#4B5563]">
            تم الإلغاء بتاريخ {cancelledAtText} · المبلغ المسترجع{" "}
            {refundAmountFormatted}
          </div>
        </>
      ) : null}
    </div>
  );
}