"use client";

import { Info } from "lucide-react";
import type { OrderDetailsPaymentSectionProps } from "../types/order-details.types";

const BANNER_BASE_CLASS =
  "flex min-h-[42.6px] w-full items-center justify-between rounded-[24px] px-[12px] py-[10px] font-sans text-[16px] font-bold leading-none";

const PINK_BANNER_CLASS = `${BANNER_BASE_CLASS} border-[0.8px] border-t-[#EFCAD8] border-x-transparent border-b-transparent bg-[#FDF2F6] text-[#5F123A]`;

const AMBER_BANNER_CLASS = `${BANNER_BASE_CLASS} border-[0.8px] border-t-[#FED7AA] border-x-transparent border-b-transparent bg-[#FFF3E0] text-[#B45309]`;

const GREEN_BANNER_CLASS =
  "flex min-h-[42.6px] w-full items-center justify-between rounded-[24px] border-[0.8px] border-t-[#BBF7D0] border-x-transparent border-b-transparent bg-[#F0FDF4] px-[12px] py-[10px] font-sans text-[16px] font-bold leading-none text-[#15803D]";

const LABEL_LIGHT_CLASS =
  "font-sans text-[16px] font-light leading-none text-[#474747]";

const VALUE_BOLD_CLASS =
  "text-left font-sans text-[16px] font-bold leading-none text-[var(--color-gray-dark-2)]";

function WhatsAppSupportRow() {
  return (
    <div className="mt-5 flex items-center justify-between border-t border-[var(--color-gray-light-2)] pt-4">
      <span className="font-sans text-xs text-[var(--color-gray-dark-1)]">
        للاستفسار تواصل معنا
      </span>
      <span className="inline-flex h-[21px] w-[44px] items-center justify-center whitespace-nowrap font-sans text-xs font-bold text-[#25D366]">
        واتساب
      </span>
    </div>
  );
}

export function OrderDetailsPaymentSection({
  lifecycleStatus,
  paidAmountFormatted,
  remainingAmountFormatted,
  returnDueFormatted,
  refundAmountFormatted,
  totalPaidFormatted,
  cancelledAtText,
  canCancelOrder,
  isCancelling,
  onCancelOrder,
  paymentMethod,
  firstPaymentTransactionId,
  firstPaymentPaidAtText,
}: OrderDetailsPaymentSectionProps) {
  return (
    <div className="mt-5 border-t border-[var(--color-gray-light-2)] pt-4">
      <h3 className="font-sans text-[20px] font-bold leading-none text-[#23161D]">
        الدفع
      </h3>

      {paymentMethod || firstPaymentTransactionId || firstPaymentPaidAtText ? (
        <dl className="mt-3.5 space-y-2.5">
          {paymentMethod ? (
            <div className="flex min-h-[21px] w-full items-center justify-between gap-4">
              <dt className={LABEL_LIGHT_CLASS}>طريقة الدفع</dt>
              <dd className={VALUE_BOLD_CLASS}>{paymentMethod}</dd>
            </div>
          ) : null}
          {firstPaymentTransactionId ? (
            <div className="flex min-h-[21px] w-full items-center justify-between gap-4">
              <dt className={LABEL_LIGHT_CLASS}>رقم عملية الدفع</dt>
              <dd className={VALUE_BOLD_CLASS}>{firstPaymentTransactionId}</dd>
            </div>
          ) : null}
          {firstPaymentPaidAtText ? (
            <div className="flex min-h-[21px] w-full items-center justify-between gap-4">
              <dt className={LABEL_LIGHT_CLASS}>تاريخ الدفع</dt>
              <dd className={VALUE_BOLD_CLASS}>{firstPaymentPaidAtText}</dd>
            </div>
          ) : null}
        </dl>
      ) : null}

      {lifecycleStatus === "preparing" ? (
        <>
          <dl className="mt-3.5 space-y-2.5">
            <div className="flex min-h-[21px] w-full items-center justify-between gap-4">
              <dt className={LABEL_LIGHT_CLASS}>المدفوع</dt>
              <dd className={VALUE_BOLD_CLASS}>{paidAmountFormatted}</dd>
            </div>

            <div className="flex min-h-[21px] w-full items-center justify-between gap-4">
              <dt className={LABEL_LIGHT_CLASS}>المتبقي عند الإرجاع</dt>
              <dd className={VALUE_BOLD_CLASS}>{remainingAmountFormatted}</dd>
            </div>
          </dl>

          <div className="mt-3 flex w-full items-center justify-start gap-1.5 text-right text-xs text-[var(--color-danger)]">
            <Info className="h-3.5 w-3.5 shrink-0" />
            <span>قد تضاف رسوم عند وجود أضرار</span>
          </div>

        {canCancelOrder ? (
            <div className="mt-5 flex w-full justify-start">
              <button
                type="button"
                disabled={isCancelling}
                onClick={onCancelOrder}
                style={{
                  borderTop: "0.8px solid #C62828",
                }}
                className="flex h-[45px] w-full items-center justify-center gap-[10px] rounded-[24px] border-[0.8px] border-[#C62828]/40 bg-transparent px-6 py-[9px] font-sans text-xs font-bold text-[#C62828] transition-colors hover:bg-[#C62828]/5 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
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
            <div className="flex min-h-[21px] w-full items-center justify-between gap-4">
              <dt className={LABEL_LIGHT_CLASS}>المدفوع</dt>
              <dd className={VALUE_BOLD_CLASS}>{paidAmountFormatted}</dd>
            </div>
          </dl>

          <div className={`mt-3 ${AMBER_BANNER_CLASS}`}>
            <span>المستحق عند الإرجاع</span>
            <span className="text-left">{returnDueFormatted}</span>
          </div>

          <p className="mt-2.5 text-right font-sans text-xs text-[var(--color-gray-dark-1)]">
            تُدفع الدفعة المتبقية عند إرجاع القطع
          </p>

          <WhatsAppSupportRow />
        </>
      ) : null}

      {lifecycleStatus === "completed" ? (
        <>
          <dl className="mt-3.5 space-y-2.5">
            <div className="flex min-h-[21px] w-full items-center justify-between gap-4">
              <dt className={LABEL_LIGHT_CLASS}>المدفوع</dt>
              <dd className={VALUE_BOLD_CLASS}>{paidAmountFormatted}</dd>
            </div>

            <div className="flex min-h-[21px] w-full items-center justify-between gap-4">
              <dt className={LABEL_LIGHT_CLASS}>دفعة الإرجاع</dt>
              <dd className={VALUE_BOLD_CLASS}>{returnDueFormatted}</dd>
            </div>
          </dl>

          <div className={`mt-3 ${PINK_BANNER_CLASS}`}>
            <span>إجمالي ما دفعته</span>
            <span className="text-left">{totalPaidFormatted}</span>
          </div>

          <div className={`mt-2.5 ${GREEN_BANNER_CLASS}`}>
            <span>تم دفع كامل المبلغ</span>
          </div>

          <WhatsAppSupportRow />
        </>
      ) : null}

      {lifecycleStatus === "cancelled" ? (
        <>
          <dl className="mt-3.5 space-y-2.5">
            <div className="flex min-h-[21px] w-full items-center justify-between gap-4">
              <dt className={LABEL_LIGHT_CLASS}>المدفوع</dt>
              <dd className={VALUE_BOLD_CLASS}>{paidAmountFormatted}</dd>
            </div>
          </dl>

          <div className={`mt-3 ${PINK_BANNER_CLASS}`}>
            <span>المبلغ المسترجع</span>
            <span className="text-left">{refundAmountFormatted}</span>
          </div>

          {cancelledAtText ? (
            <p className="mt-2.5 text-right font-sans text-xs text-[var(--color-gray-dark-1)]">
              تم الإلغاء بتاريخ {cancelledAtText}
            </p>
          ) : null}

          {cancelledAtText || refundAmountFormatted ? (
            <div className="mt-3 flex min-h-[42.6px] w-full items-center justify-between gap-4 rounded-[10px] border-[0.8px] border-[#E5E7EB] bg-[#F3F4F6] px-[12px] py-[10px] font-sans text-[16px] font-bold leading-none text-[#4B5563]">
              <span>
                {cancelledAtText ? `تم الإلغاء بتاريخ ${cancelledAtText}` : ""}
              </span>
              <span className="text-left">
                {refundAmountFormatted
                  ? `المبلغ المسترجع ${refundAmountFormatted}`
                  : ""}
              </span>
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
