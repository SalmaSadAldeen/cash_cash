"use client";

import * as React from "react";
import Link from "next/link";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { normalizeApiError } from "@/shared/lib/api-error";
import { BookingDetailsForm } from "./BookingDetailsForm";
import { BookingSummaryCard } from "./BookingSummaryCard";
import { CheckoutHeader } from "./CheckoutHeader";
import { CheckoutSuccessModal } from "./CheckoutSuccessModal";
import { PaymentDetailsForm } from "./PaymentDetailsForm";
import { useCheckout } from "../hooks/use-checkout";
import { mockCart } from "../api/mock-checkout";
import {
  checkoutSchema,
  type CheckoutSchemaValues,
} from "../schemas/checkout.schema";
import type {
  CheckoutCartView,
  CheckoutRequest,
} from "../types/checkout.types";

const initialValues: CheckoutSchemaValues = {
  deliveryAt: "",
  contactPhone: "",
  deliveryAddress: "",
  deliveryService: "EVENT_DELIVERY",
  assemblyService: false,
  photographyService: false,
  djService: false,
  cardNumber: "",
  cardExpiry: "",
  cardCvv: "",
  acceptPolicy: false,
};

function deliveryDateToUtc(value: string): string {
  const [day, month, year] = value.split("/").map(Number);
  return new Date(Date.UTC(year, month - 1, day, 12, 0, 0)).toISOString();
}

export function CheckoutView() {
  const { cartQuery, mutation, minimumDeliveryDate, mockMode } = useCheckout();
  const [successOpen, setSuccessOpen] = React.useState(false);
  const [successIsPreview, setSuccessIsPreview] = React.useState(false);

  const methods = useForm<CheckoutSchemaValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: initialValues,
    mode: "onSubmit",
    reValidateMode: "onSubmit",
  });

  const error = mutation.error ? normalizeApiError(mutation.error) : null;
  const rawCart = mockMode ? mockCart : cartQuery.data ?? mockCart;
  const items = Array.isArray(rawCart?.items) ? rawCart.items : [];
  const cart: CheckoutCartView = {
    ...mockCart,
    ...rawCart,
    items,
  };

  const cartError =
    !mockMode && cartQuery.isError
      ? normalizeApiError(cartQuery.error).userMessage
      : undefined;

  async function onSubmit(values: CheckoutSchemaValues) {
    const payload: CheckoutRequest = {
      deliveryAddress: values.deliveryAddress.trim(),
      deliveryAt: deliveryDateToUtc(values.deliveryAt),
      notes: null,
      paymentMethod: "CARD",
    };

    const deliveryFee =
      values.deliveryService === "SELF_PICKUP"
        ? 0
        : Number(cart?.previewPricing?.deliveryFee ?? 25);
    const assemblyFee = values.assemblyService
      ? Number(cart?.previewPricing?.assemblyFee ?? 1500)
      : 0;
    const photographyFee = values.photographyService
      ? Number(cart?.previewPricing?.photographyFee ?? 1500)
      : 0;
    const djFee = values.djService
      ? Number(cart?.previewPricing?.djFee ?? 1500)
      : 0;
    const refundableDeposit = Number(
      cart?.previewPricing?.refundableDeposit ?? 130
    );
    const previewTotal =
      Number(cart?.totalAmount ?? 0) +
      deliveryFee +
      assemblyFee +
      photographyFee +
      djFee +
      refundableDeposit;

    // Discard sensitive card/contact inputs immediately after client-side validation.
    values.cardNumber = "";
    values.cardExpiry = "";
    values.cardCvv = "";
    values.contactPhone = "";
    methods.setValue("cardNumber", "", { shouldValidate: false });
    methods.setValue("cardExpiry", "", { shouldValidate: false });
    methods.setValue("cardCvv", "", { shouldValidate: false });
    methods.setValue("contactPhone", "", { shouldValidate: false });

    try {
      const response = await mutation.mutateAsync({ payload, previewTotal });
      const redirectUrl = response.data.payment.provider?.redirectUrl;
      if (!cart?.previewOnly && !mockMode && redirectUrl) {
        window.location.assign(redirectUrl);
        return;
      }
      setSuccessIsPreview(Boolean(cart?.previewOnly || mockMode));
      setSuccessOpen(true);
      await cartQuery.refetch();
    } catch {
      // Error feedback is shown via mutation error state; unchanged retry keeps idempotency safety.
    }
  }

  return (
    <div className="checkout-page-bg relative min-h-[70vh] overflow-hidden bg-[#F6EBE5] px-4 py-8 sm:px-6 sm:py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[url('/images/checkout-bg.png')] bg-cover bg-center bg-no-repeat opacity-90"
      />

      <div className="relative z-10 mx-auto max-w-6xl">
        {!items.length ? (
          <div className="rounded-2xl bg-white/95 p-8 text-center">
            <p className="font-bold text-berry-dark-2">سلتك فارغة</p>
            <Link
              className="mt-4 inline-block text-sm font-bold text-berry underline"
              href="/products"
            >
              تصفحي المنتجات
            </Link>
          </div>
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
                isSubmitting={mutation.isPending}
                isDisabled={!mockMode && cartQuery.isFetching}
                errorMessage={error?.userMessage ?? cartError}
                orderTotal={
                  cart.previewOnly
                    ? Number(mutation.data?.data.order.totalAmount) || undefined
                    : undefined
                }
              />
            </form>
          </FormProvider>
        )}
      </div>

      <CheckoutSuccessModal
        open={successOpen}
        orderId={mutation.data?.data.order.id}
        isPreview={successIsPreview}
        onClose={() => setSuccessOpen(false)}
      />
    </div>
  );
}