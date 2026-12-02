"use client";

import { SuccessModal } from "../../../shared/components/ui/SuccessModal";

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
  const description = isPreview
    ? `معاينة تجريبية للحجز${orderId ? ` #${orderId}` : ""}. فريق «كَشكِش» بدأ بتجهيز قطعك لموعدك. تابع حالة حجزك وفاتورتك من «حجوزاتي»`
    : `فريق «كَشكِش» بدأ بتجهيز قطعك لموعدك${orderId ? ` (طلب #${orderId})` : ""}. تابع حالة حجزك وفاتورتك من «حجوزاتي»`;

  return (
    <SuccessModal
      open={open}
      title="حُجزت زينتك بنجاح!"
      description={description}
      actionHref="/profile"
      actionLabel="حجوزاتي"
      onClose={onClose}
    />
  );
}