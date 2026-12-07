"use client";

import * as React from "react";
import type { UseFormReturn } from "react-hook-form";
import { normalizeApiError } from "@/shared/lib/api-error";
import type { CheckoutSchemaValues } from "../schemas/checkout.schema";
import type {
  CheckoutPaymentVerification,
  CheckoutPendingPayment,
} from "../types/checkout.types";

export const PENDING_PAYMENT_STORAGE_KEY = "kashkash_checkout_pending_payment";

export function clearPendingPayment() {
  try {
    window.sessionStorage.removeItem(PENDING_PAYMENT_STORAGE_KEY);
  } catch {
    // Ignore storage cleanup errors.
  }
}

interface UseCardPaymentVerificationParams {
  methods: UseFormReturn<CheckoutSchemaValues>;
  verifyPayment: (params: {
    orderId: number;
    paymentId: number;
    providerReference?: string;
  }) => Promise<CheckoutPaymentVerification>;
  onVerifiedPaid: () => void;
}

export function useCardPaymentVerification({
  methods,
  verifyPayment,
  onVerifiedPaid,
}: UseCardPaymentVerificationParams) {
  const [pendingPayment, setPendingPayment] =
    React.useState<CheckoutPendingPayment | null>(null);
  const [paymentVerificationError, setPaymentVerificationError] =
    React.useState<string | null>(null);

  const clearCardInputs = React.useCallback(() => {
    methods.setValue("cardNumber", "", { shouldValidate: false });
    methods.setValue("cardExpiry", "", { shouldValidate: false });
    methods.setValue("cardCvv", "", { shouldValidate: false });
  }, [methods]);

  const onVerifyCardPayment = React.useCallback(async () => {
    if (!pendingPayment) return;

    setPaymentVerificationError(null);
    const values = methods.getValues();
    const cleanCard = values.cardNumber.replace(/\s+/g, "");
    let hasError = false;

    if (!/^\d{12,19}$/.test(cleanCard)) {
      methods.setError("cardNumber", {
        type: "manual",
        message: "يرجى إدخال رقم بطاقة صحيح.",
      });
      hasError = true;
    }

    const expiryMatch = values.cardExpiry
      .trim()
      .match(/^(\d{2})\/(\d{2}|\d{4})$/);
    const expiryMonth = expiryMatch ? Number(expiryMatch[1]) : 0;
    const expiryYear = expiryMatch
      ? expiryMatch[2].length === 2
        ? 2000 + Number(expiryMatch[2])
        : Number(expiryMatch[2])
      : 0;
    const now = new Date();
    const expiryIsValid =
      Boolean(expiryMatch) &&
      expiryMonth >= 1 &&
      expiryMonth <= 12 &&
      expiryYear >= now.getFullYear() &&
      (expiryYear > now.getFullYear() || expiryMonth >= now.getMonth() + 1);

    if (!expiryIsValid) {
      methods.setError("cardExpiry", {
        type: "manual",
        message:
          "يرجى إدخال تاريخ انتهاء البطاقة بصيغة MM/YY أو MM/YYYY.",
      });
      hasError = true;
    }

    if (!/^\d{3,4}$/.test(values.cardCvv)) {
      methods.setError("cardCvv", {
        type: "manual",
        message: "يرجى إدخال رمز الأمان (3 أو 4 أرقام).",
      });
      hasError = true;
    }

    if (hasError) return;

    try {
      const result = await verifyPayment({
        orderId: pendingPayment.orderId,
        paymentId: pendingPayment.paymentId,
        providerReference: pendingPayment.providerReference,
      });

      if (result.payment.status?.toLowerCase() === "paid") {
        clearPendingPayment();
        setPendingPayment(null);
        onVerifiedPaid();
      } else {
        setPaymentVerificationError(
          "لم يتم تأكيد الدفع بعد. يرجى المحاولة مرة أخرى.",
        );
      }
    } catch (caught) {
      setPaymentVerificationError(normalizeApiError(caught).userMessage);
    } finally {
      clearCardInputs();
    }
  }, [clearCardInputs, methods, onVerifiedPaid, pendingPayment, verifyPayment]);

  const onBackFromCardPayment = React.useCallback(() => {
    setPendingPayment(null);
    setPaymentVerificationError(null);
    clearCardInputs();
  }, [clearCardInputs]);

  return {
    pendingPayment,
    setPendingPayment,
    paymentVerificationError,
    setPaymentVerificationError,
    onVerifyCardPayment,
    onBackFromCardPayment,
  };
}