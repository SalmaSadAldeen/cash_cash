// src/features/cancel-order/components/CancelRefundSummaryCard.tsx
"use client";

import * as React from "react";

export interface CancelOrderRefundSummaryData {
  totalAmount?: number | string;
  paidAmount?: number | string;
  discountAmount?: number | string;
  refundAmount?: number | string;
  isMoreThan24Hours?: boolean;
  currency?: string;
}

export interface CancelRefundSummaryCardProps {
  summary?: CancelOrderRefundSummaryData;
}

function formatAmount(value: number | string | undefined): string {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value.toLocaleString("en-US");
  }
  if (typeof value === "string" && value.trim() !== "") {
    return value;
  }
  return "0";
}

export const CancelRefundSummaryCard: React.FC<
  CancelRefundSummaryCardProps
> = ({ summary }) => {
  const currencyLabel = summary?.currency || "ل.س.ج";
  const showDiscount =
    summary?.isMoreThan24Hours === false ||
    (typeof summary?.discountAmount === "number" && summary.discountAmount > 0) ||
    (typeof summary?.discountAmount === "string" &&
      Number(summary.discountAmount) > 0);

  return (
    <div className="rounded-[16px] border border-gray-light-2 bg-surface-bg p-4">
      <div className="space-y-2 font-sans text-xs">
        <div className="flex items-center justify-between text-gray">
          <span>إجمالي قيمة الحجز</span>
          <span className="font-medium text-gray-dark-2">
            {formatAmount(summary?.totalAmount)} {currencyLabel}
          </span>
        </div>

        <div className="flex items-center justify-between text-gray">
          <span>المبلغ المدفوع</span>
          <span className="font-medium text-gray-dark-2">
            {formatAmount(summary?.paidAmount)} {currencyLabel}
          </span>
        </div>

        {showDiscount && (
          <div className="flex items-center justify-between text-danger">
            <span>خصم الإلغاء</span>
            <span className="font-medium">
              - {formatAmount(summary?.discountAmount)} {currencyLabel}
            </span>
          </div>
        )}

        <div className="my-2 border-t border-gray-light-2" />

        <div className="flex items-center justify-between rounded-[12px] bg-berry/5 px-3 py-2">
          <span className="text-sm font-bold text-gray-dark-2">
            المبلغ المسترجع
          </span>
          <span className="text-sm font-bold text-berry">
            {formatAmount(summary?.refundAmount)} {currencyLabel}
          </span>
        </div>
      </div>

      <p className="mt-2.5 font-sans text-[11px] leading-relaxed text-gray">
        لن يتم تحصيل أي دفعة متبقية بعد تأكيد إلغاء الحجز.
      </p>
    </div>
  );
};