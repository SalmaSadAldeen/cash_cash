// src/features/cancel-order/components/CancelOrderModal.tsx
"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { AppButton } from "@/shared/components/ui/app-button";
import { SuccessModal } from "@/shared/components/ui/SuccessModal";
import { cancelOrderById } from "@/features/orders/api/orders-api";
import { getErrorMessage } from "@/shared/lib/api-error";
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

export const CancelOrderModal: React.FC<CancelOrderModalProps> = ({
  open,
  onClose,
  order,
  refundSummary,
  onCancelled,
}) => {
  const isMoreThan24Hours = refundSummary?.isMoreThan24Hours !== false;

  const [isCancelling, setIsCancelling] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [successOpen, setSuccessOpen] = React.useState(false);

  const resetState = () => {
    setIsCancelling(false);
    setErrorMessage(null);
  };

  const handleClose = () => {
    if (isCancelling) return;
    resetState();
    onClose();
  };

  const handleConfirm = async () => {
    setIsCancelling(true);
    setErrorMessage(null);

    try {
      const updated = await cancelOrderById(order.id);
      const cancelledOrder: Order = {
        ...order,
        ...updated,
        status: updated.status ?? "cancelled",
        canCancel: false,
      };

      setIsCancelling(false);
      setSuccessOpen(true);
      onCancelled?.(cancelledOrder);
    } catch (error) {
      setIsCancelling(false);
      setErrorMessage(getErrorMessage(error));
    }
  };

  const handleSuccessClose = () => {
    setSuccessOpen(false);
    resetState();
    onClose();
  };

  if (!open && !successOpen) {
    return null;
  }

  const refundAmount = refundSummary?.refundAmount ?? 200;
  const currency = order.currency || "ل.س.ج";

  const cancelSuccessIcon = (
    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#DCE6DD]">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#247A37] text-white">
        <Check className="h-6 w-6" strokeWidth={2.5} aria-hidden="true" />
      </span>
    </span>
  );

  return (
    <>
      {open && !successOpen && (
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
                <p className="mt-1 text-xs text-gray">
                  يمكنك مراجعة سياسة الإلغاء والمبلغ المسترجع قبل تأكيد إلغاء
                  الحجز #{order.id}.
                </p>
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

              <CancelRefundSummaryCard summary={refundSummary} />

              {errorMessage && (
                <p
                  role="alert"
                  className="rounded-[12px] bg-danger/10 px-3 py-2 text-xs font-medium text-danger"
                >
                  {errorMessage}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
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
                className="!h-[45px] !w-[185px] !min-h-[44px] !rounded-[100px] !px-3 !py-0 !text-[16px] !font-bold !leading-none"
              >
                تأكيد الإلغاء
              </AppButton>
            </div>
          </div>
        </div>
      )}

      <SuccessModal
        open={successOpen}
        onClose={handleSuccessClose}
        icon={cancelSuccessIcon}
        title="أُلغي الحجز بنجاح!"
        description={`المبلغ المسترجع ${refundAmount} ${currency}`}
      />
    </>
  );
};