"use client";

import { SuccessModal } from "../../../shared/components/ui/SuccessModal";

export function CheckoutSuccessModal({
  open,
  orderId,
  onClose,
}: {
  open: boolean;
  orderId?: number;
  onClose: () => void;
}) {
  const description = `فريق «كَشكِش» بدأ بتجهيز قطعك لموعدك${
    orderId ? ` (طلب #${orderId})` : ""
  }. تابع حالة حجزك وفاتورتك من «حجوزاتي»`;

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