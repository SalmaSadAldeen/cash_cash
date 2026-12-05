"use client";

import * as React from "react";
import Link from "next/link";
import { FormProvider } from "react-hook-form";
import { CartStepper } from "@/features/cart/components/CartStepper";
import { useCheckoutController } from "../hooks/useCheckoutController";
import { BookingDetailsForm } from "./BookingDetailsForm";
import { BookingSummaryCard } from "./BookingSummaryCard";
import { CheckoutHeader } from "./CheckoutHeader";
import { CheckoutSuccessModal } from "./CheckoutSuccessModal";
import { PaymentDetailsForm } from "./PaymentDetailsForm";

export interface CheckoutViewProps {
  /** إذا كان الدفع مباشراً من واجهة التفاصيل دون مسح سلة المستخدم */
  isDirectBuy?: boolean;
}

export function CheckoutView({ isDirectBuy = false }: CheckoutViewProps) {
  const {
    methods,
    cart,
    items,
    isCartLoading,
    isSummaryDisabled,
    minimumDeliveryDate,
    quote,
    quoteLoading,
    quoteError,
    checkoutErrorMessage,
    paymentRetryNotice,
    isSubmitting,
    orderId,
    successOpen,
    setSuccessOpen,
    onSubmit,
  } = useCheckoutController(isDirectBuy);

  return (
    <div className="relative min-h-[70vh] overflow-hidden bg-[#F6EBE5] px-4 py-8 sm:px-6 sm:py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[url('/images/checkout-bg.png')] bg-cover bg-center bg-no-repeat opacity-10"
      />

      <div className="relative z-10 mx-auto max-w-6xl">
        {!isDirectBuy && (
          <div className="mb-6">
            <CartStepper activeStep={successOpen ? 3 : 2} />
          </div>
        )}

        {paymentRetryNotice && (
          <div className="mb-5 rounded-2xl border border-amber-500/40 bg-amber-50 px-4 py-3 text-right text-sm font-medium text-amber-950">
            {paymentRetryNotice}
          </div>
        )}

        {isCartLoading ? (
          <div className="rounded-2xl bg-white/95 p-8 text-center">
            <p className="font-bold text-berry-dark-2">جارٍ تحميل السلة...</p>
          </div>
        ) : !items.length ? (
          !successOpen ? (
            <div className="rounded-2xl bg-white/95 p-8 text-center">
              <p className="font-bold text-berry-dark-2">سلتك فارغة</p>
              <Link
                className="mt-4 inline-block text-sm font-bold text-berry underline"
                href="/products"
              >
                تصفحي المنتجات
              </Link>
            </div>
          ) : null
        ) : (
          <FormProvider {...methods}>
            <form
              autoComplete="off"
              onSubmit={methods.handleSubmit(onSubmit)}
              className="grid items-start gap-7 lg:grid-cols-[1.1fr_0.9fr]"
            >
              <div className="space-y-7 rounded-3xl bg-[#F6EBE5]/45 p-4 sm:p-6">
                <CheckoutHeader />
                <BookingDetailsForm minimumDate={minimumDeliveryDate} />
                <div className="h-px bg-border/60" />
                <PaymentDetailsForm />
              </div>

              <BookingSummaryCard
                cart={cart}
                isSubmitting={isSubmitting}
                isDisabled={isSummaryDisabled}
                errorMessage={checkoutErrorMessage}
                quote={quote}
                quoteLoading={quoteLoading}
                quoteError={quoteError}
              />
            </form>
          </FormProvider>
        )}
      </div>

      <CheckoutSuccessModal
        open={successOpen}
        orderId={orderId}
        onClose={() => setSuccessOpen(false)}
      />
    </div>
  );
}