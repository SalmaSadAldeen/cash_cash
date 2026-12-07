"use client";

import * as React from "react";
import Image from "next/image";
import { AppButton } from "@/shared/components/ui/app-button";
import { SuccessModal } from "@/shared/components/ui/SuccessModal";
import { cancelOrderById } from "@/features/orders/api/orders-api";
import { formatOrderMoney } from "@/features/orders/hooks/order-helpers";
import { getErrorMessage } from "@/shared/lib/api-error";
import { fetchCancellationQuote } from "../api/cancel-order.api";
import { CancelPolicyCard } from "./CancelPolicyCard";
import {
  CancelRefundSummaryCard,
  type CancelOrderRefundSummaryData,
} from "./CancelRefundSummaryCard";
import type { Order } from "@/features/orders/types/order";

export interface CancelOrderModalProps {
  open: boolean;
  onClose: () => void;
  order: Order;
  refundSummary?: CancelOrderRefundSummaryData;
  onCancelled?: (cancelledOrder: Order) => void;
}

interface ConfirmedRefund {
  orderId: number;
  amount: number;
  currency?: string;
}

type OrderCancellationPayload = {
  refundAmount?: number | string | null;
  deductionAmount?: number | string | null;
  totalAmount?: number | string | null;
  paidAmount?: number | string | null;
  currency?: string | null;
  hoursUntilDelivery?: number | null;
};

type CancelOrderApiEnvelope = Order & {
  refundAmount?: number | string | null;
  currency?: string | null;
  cancellation?: OrderCancellationPayload | null;
  data?:
    | (Partial<Order> & {
        refundAmount?: number | string | null;
        currency?: string | null;
        cancellation?: OrderCancellationPayload | null;
      })
    | null;
};

function parseAmount(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value.trim());
    return Number.isFinite(parsed) ? parsed : undefined;
  }
  return undefined;
}

function extractRefundAmount(payload: CancelOrderApiEnvelope): number | undefined {
  return (
    parseAmount(payload.cancellation?.refundAmount) ??
    parseAmount(payload.data?.cancellation?.refundAmount) ??
    parseAmount(payload.refundAmount) ??
    parseAmount(payload.data?.refundAmount)
  );
}

function extractCurrency(
  payload: CancelOrderApiEnvelope,
  fallbackOrder: Order,
  fallbackCurrency?: string
): string | undefined {
  return (
    payload.cancellation?.currency ||
    payload.data?.cancellation?.currency ||
    payload.currency ||
    payload.data?.currency ||
    payload.pricing?.currency ||
    payload.data?.pricing?.currency ||
    fallbackOrder.currency ||
    fallbackOrder.pricing?.currency ||
    fallbackCurrency
  );
}

export const CancelOrderModal: React.FC<CancelOrderModalProps> = ({
  open,
  onClose,
  order,
  refundSummary,
  onCancelled,
}) => {
  const [quoteOverride, setQuoteOverride] = React.useState<{
    orderId: number;
    data: Partial<CancelOrderRefundSummaryData>;
  } | null>(null);
  const [isCancelling, setIsCancelling] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [successOpen, setSuccessOpen] = React.useState(false);
  const [successOrderId, setSuccessOrderId] = React.useState<number | null>(null);
  const [confirmedRefundState, setConfirmedRefundState] = React.useState<
    ConfirmedRefund | undefined
  >(undefined);

  React.useEffect(() => {
    if (!open || !order?.id) return;
    let active = true;

    void fetchCancellationQuote(order.id)
      .then((quote) => {
        if (!active || !quote) return;
        const rawQuote = quote as typeof quote & {
          data?: typeof quote & OrderCancellationPayload;
        };
        const quoteData = rawQuote.data ?? rawQuote;

        const hours =
          typeof quoteData.hoursUntilDelivery === "number"
            ? quoteData.hoursUntilDelivery
            : undefined;

        setQuoteOverride({
          orderId: order.id,
          data: {
            totalAmount: parseAmount(quoteData.totalAmount),
            paidAmount: parseAmount(quoteData.paidAmount),
            discountAmount: parseAmount(quoteData.deductionAmount),
            refundAmount: parseAmount(quoteData.refundAmount),
            isMoreThan24Hours:
              typeof hours === "number" ? hours > 24 : undefined,
            currency: quoteData.currency || undefined,
          },
        });
      })
      .catch(() => {
        // Keep existing refundSummary when quote endpoint is unavailable
      });

    return () => {
      active = false;
    };
  }, [open, order?.id]);

  const activeOverride =
    quoteOverride && quoteOverride.orderId === order?.id
      ? quoteOverride.data
      : undefined;

  const effectiveSummary: CancelOrderRefundSummaryData | undefined =
    refundSummary || activeOverride
      ? {
          ...refundSummary,
          totalAmount: activeOverride?.totalAmount ?? refundSummary?.totalAmount,
          paidAmount: activeOverride?.paidAmount ?? refundSummary?.paidAmount,
          discountAmount:
            activeOverride?.discountAmount ?? refundSummary?.discountAmount,
          refundAmount:
            activeOverride?.refundAmount ?? refundSummary?.refundAmount,
          isMoreThan24Hours:
            activeOverride?.isMoreThan24Hours ??
            refundSummary?.isMoreThan24Hours,
          currency: activeOverride?.currency ?? refundSummary?.currency,
        }
      : undefined;

  const isMoreThan24Hours = effectiveSummary?.isMoreThan24Hours !== false;

  const confirmedRefund =
    confirmedRefundState && confirmedRefundState.orderId === order?.id
      ? confirmedRefundState
      : undefined;

  const isCurrentOrderSuccess = successOpen && successOrderId === order?.id;

  const resetState = () => {
    setIsCancelling(false);
    setErrorMessage(null);
    setConfirmedRefundState(undefined);
    setSuccessOpen(false);
    setSuccessOrderId(null);
  };

  const handleClose = () => {
    if (isCancelling) return;
    resetState();
    onClose();
  };

  React.useEffect(() => {
    if (!open || isCurrentOrderSuccess) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isCancelling) {
        event.preventDefault();
        setIsCancelling(false);
        setErrorMessage(null);
        setConfirmedRefundState(undefined);
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, isCurrentOrderSuccess, isCancelling, onClose]);

  const handleConfirm = async () => {
    setIsCancelling(true);
    setErrorMessage(null);

    try {
      const updated = (await cancelOrderById(
        order.id
      )) as CancelOrderApiEnvelope;

      const updatedOrderFields = updated.data ?? updated;
      const refundAmount =
        extractRefundAmount(updated) ??
        parseAmount(effectiveSummary?.refundAmount);

      const resolvedCurrency = extractCurrency(
        updated,
        order,
        effectiveSummary?.currency
      );

      const cancelledOrder: Order = {
        ...order,
        ...updatedOrderFields,
        id: updatedOrderFields.id ?? order.id,
        status: updatedOrderFields.status ?? "cancelled",
        canCancel: false,
      };

      setConfirmedRefundState(
        refundAmount === undefined
          ? undefined
          : {
              orderId: order.id,
              amount: refundAmount,
              currency: resolvedCurrency,
            }
      );
      setIsCancelling(false);
      setSuccessOpen(true);
      setSuccessOrderId(order.id);
      onCancelled?.(cancelledOrder);
    } catch (error) {
      setIsCancelling(false);
      setErrorMessage(getErrorMessage(error));
    }
  };

  const handleSuccessClose = () => {
    resetState();
    onClose();
  };

  if (!open && !isCurrentOrderSuccess) {
    return null;
  }

  const cancelSuccessIcon = (
    <Image
      src="/icons/Vector.svg"
      alt=""
      width={64}
      height={64}
      aria-hidden="true"
      className="h-16 w-16 object-contain"
    />
  );

  return (
    <>
      {open && !isCurrentOrderSuccess && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-order-modal-title"
        >
          <div className="flex min-h-[540.8px] w-full max-w-[444px] flex-col justify-between gap-[12px] rounded-[24px] bg-surface-bg p-[24px] font-sans shadow-lg">
            <div className="space-y-3">
              <div>
                <h2
                  id="cancel-order-modal-title"
                  className="text-lg font-bold text-gray-dark-2"
                >
                  تأكيد إلغاء الحجز
                </h2>
              </div>

              <div className="space-y-2.5">
                <CancelPolicyCard
                  title="الإلغاء قبل أكثر من 24 ساعة من الموعد"
                  description="يتم استرجاع كامل المبلغ المدفوع دون خصم رسوم إلغاء."
                  isActive={isMoreThan24Hours}
                />

                <CancelPolicyCard
                  title="الإلغاء خلال أقل من 24 ساعة من الموعد"
                  description="يتم تطبيق خصم إلغاء بحسب شروط الحجز."
                  isActive={!isMoreThan24Hours}
                />
              </div>

              <CancelRefundSummaryCard summary={effectiveSummary} />

              {errorMessage && (
                <p
                  role="alert"
                  className="rounded-[12px] bg-danger/10 px-3 py-2 text-xs font-medium text-danger"
                >
                  {errorMessage}
                </p>
              )}
            </div>

            <div className="flex flex-row-reverse items-center justify-between gap-3 pt-1">
              <AppButton
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={isCancelling}
                className="!h-[45px] !w-[187px] !rounded-[24px] !p-3 !text-[16px] !font-bold !leading-none"
              >
                تراجع
              </AppButton>

              <AppButton
                type="button"
                variant="primary"
                onClick={handleConfirm}
                isLoading={isCancelling}
                loadingText="جارٍ الإلغاء..."
                className="!h-[45px] !w-[185px] !min-h-[44px] !rounded-[100px] !bg-[#C62828] !px-3 !py-0 !text-[16px] !font-bold !leading-none !text-white hover:!bg-[#B71C1C]"
              >
                تأكيد الإلغاء
              </AppButton>
            </div>
          </div>
        </div>
      )}

      <SuccessModal
        open={isCurrentOrderSuccess}
        onClose={handleSuccessClose}
        icon={cancelSuccessIcon}
        title="أُلغي الحجز بنجاح!"
        description={
          confirmedRefund
            ? `المبلغ المسترجع ${formatOrderMoney(
                confirmedRefund.amount,
                confirmedRefund.currency
              )}`
            : ""
        }
        actionHref="/orders"
        actionLabel="حجوزاتي"
      />
    </>
  );
};