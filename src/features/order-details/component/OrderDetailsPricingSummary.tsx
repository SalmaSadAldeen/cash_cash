"use client";

import { useOrderPricingBreakdown } from "../hooks/use-order-pricing-breakdown";
import type { OrderDetailsPricingSummaryProps } from "../types/order-details.types";
import { OrderDetailsPaymentSection } from "./OrderDetailsPaymentSection";

export interface OrderDetailsPricingSummaryExtendedProps extends OrderDetailsPricingSummaryProps {
  onCancelOrder?: () => void;
  isCancelling?: boolean;
}

export function OrderDetailsPricingSummary({
  order,
  currencyLabel,
  onCancelOrder,
  isCancelling = false,
}: OrderDetailsPricingSummaryExtendedProps) {
  const {
    lifecycleStatus,
    lines,
    totalFormatted,
    refundableDepositFormatted,
    paidAmountFormatted,
    remainingAmountFormatted,
    returnDueFormatted,
    refundAmountFormatted,
    totalPaidFormatted,
    cancelledAtText,
    whatsappHref,
    paymentMethod,
    firstPaymentTransactionId,
    firstPaymentPaidAtText,
  } = useOrderPricingBreakdown(order, currencyLabel);

  const canCancelOrder =
    order.canCancel !== false && lifecycleStatus === "preparing";

  return (
    <div className="mt-5 w-full  border-[var(--color-gray-light-2)] pt-5">
      <h2 className="font-sans text-base font-bold leading-none text-[var(--color-gray-dark-2)]">
        تفاصيل المبلغ
      </h2>

      <dl className="mt-3.5 space-y-3">
        {lines.map((line) => (
          <div
            key={line.key}
            className="flex min-h-[21px] w-full items-center justify-between gap-4"
          >
            <dt className="font-sans text-sm font-normal text-[var(--color-gray-dark-1)]">
              {line.label}
            </dt>
            <dd className="min-h-[21px] min-w-[71px] text-left font-sans text-sm font-semibold text-[var(--color-gray-dark-2)]">
              {line.valueText}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-5 border-t border-[var(--color-gray-light-2)] pt-4">
        <div className="flex items-center justify-between gap-4 font-sans text-[24px] font-bold leading-none text-[#5F123A]">
          <span>الإجمالي</span>
          <span className="inline-flex min-h-[32px] min-w-[81px] items-center justify-end text-left">
            {totalFormatted}
          </span>
        </div>

        {lifecycleStatus === "cancelled" ? (
          <p className="mt-2.5 text-right font-[family-name:var(--font-cairo)] text-[12.5px] font-medium leading-[20.63px] text-[var(--color-gray-dark-1)]">
            مبلغ الضمان (مسترد): {refundableDepositFormatted}
          </p>
        ) : null}
      </div>

      <div className="mt-5">
        <OrderDetailsPaymentSection
          lifecycleStatus={lifecycleStatus}
          paidAmountFormatted={paidAmountFormatted}
          remainingAmountFormatted={remainingAmountFormatted}
          returnDueFormatted={returnDueFormatted}
          refundAmountFormatted={refundAmountFormatted}
          totalPaidFormatted={totalPaidFormatted}
          cancelledAtText={cancelledAtText}
          whatsappHref={whatsappHref}
          canCancelOrder={canCancelOrder}
          isCancelling={isCancelling}
          onCancelOrder={onCancelOrder}
          paymentMethod={paymentMethod}
          firstPaymentTransactionId={firstPaymentTransactionId}
          firstPaymentPaidAtText={firstPaymentPaidAtText}
        />
      </div>
    </div>
  );
}