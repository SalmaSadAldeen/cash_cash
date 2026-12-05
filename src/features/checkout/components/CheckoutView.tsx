"use client";

import * as React from "react";
import Link from "next/link";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { normalizeApiError } from "@/shared/lib/api-error";
import {
  DIRECT_CHECKOUT_STORAGE_KEY,
  type DirectCheckoutPayload,
} from "@/features/product/hooks/useProductSelection";
import { BookingDetailsForm } from "./BookingDetailsForm";
import { BookingSummaryCard } from "./BookingSummaryCard";
import { CheckoutHeader } from "./CheckoutHeader";
import { CheckoutSuccessModal } from "./CheckoutSuccessModal";
import { PaymentDetailsForm } from "./PaymentDetailsForm";
import { useCheckout } from "../hooks/use-checkout";
import { mockCart } from "../api/mock-checkout";
import {
  checkoutSchema,
  displayDateToIsoString,
  type CheckoutSchemaValues,
} from "../schemas/checkout.schema";
import type {
  CheckoutCartItemView,
  CheckoutCartView,
  CheckoutRequest,
} from "../types/checkout.types";

const initialValues: CheckoutSchemaValues = {
  deliveryAt: "",
  contactPhone: "",
  deliveryAddress: "",
  paymentMethod: "CARD",
  deliveryService: "EVENT_DELIVERY",
  assemblyService: false,
  photographyService: false,
  djService: false,
  cardNumber: "",
  cardExpiry: "",
  cardCvv: "",
  notes: "",
  acceptPolicy: false,
};

export interface CheckoutViewProps {
  /** إذا كان الدفع مباشراً من واجهة التفاصيل دون مسح سلة المستخدم */
  isDirectBuy?: boolean;
}

export function CheckoutView({ isDirectBuy = false }: CheckoutViewProps) {
  const { cartQuery, mutation, minimumDeliveryDate, mockMode } = useCheckout();
  const [successOpen, setSuccessOpen] = React.useState(false);
  const [successIsPreview, setSuccessIsPreview] = React.useState(false);
  const [paymentRetryNotice, setPaymentRetryNotice] = React.useState<
    string | null
  >(null);
  const [directPayload, setDirectPayload] =
    React.useState<DirectCheckoutPayload | null>(null);

  const methods = useForm<CheckoutSchemaValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: initialValues,
    mode: "onSubmit",
    reValidateMode: "onSubmit",
  });

  React.useEffect(() => {
    if (!isDirectBuy || typeof window === "undefined") return;
    try {
      const raw = window.sessionStorage.getItem(DIRECT_CHECKOUT_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<DirectCheckoutPayload>;
      if (!parsed || typeof parsed.productId !== "number") return;

      const normalizedDirect: DirectCheckoutPayload = {
        productId: parsed.productId,
        name: parsed.name ?? "",
        imageUrl: parsed.imageUrl,
        unitPrice: parsed.unitPrice ?? "0.00",
        currency: parsed.currency ?? "SYP",
        quantity: parsed.quantity && parsed.quantity > 0 ? parsed.quantity : 1,
        deliveryDate: parsed.deliveryDate,
        notes: parsed.notes,
        colorName: parsed.colorName,
        capacity: parsed.capacity,
      };

      setDirectPayload(normalizedDirect);

      if (normalizedDirect.deliveryDate) {
        methods.setValue("deliveryAt", normalizedDirect.deliveryDate, {
          shouldValidate: false,
        });
      }
      if (normalizedDirect.notes) {
        methods.setValue("notes", normalizedDirect.notes, {
          shouldValidate: false,
        });
      }
    } catch {
      setDirectPayload(null);
    }
  }, [isDirectBuy, methods]);

  const error = mutation.error ? normalizeApiError(mutation.error) : null;
  const rawCart = mockMode ? mockCart : cartQuery.data ?? mockCart;

const directItems: CheckoutCartItemView[] = React.useMemo(() => {
    if (!isDirectBuy || !directPayload) return [];
    const cleanedPrice = Number(
      String(directPayload.unitPrice ?? 0).replace(/[^0-9.-]/g, "")
    );
    const safeUnit = Number.isFinite(cleanedPrice) ? cleanedPrice : 0;
    const safeQty = directPayload.quantity > 0 ? directPayload.quantity : 1;
    const subtotal = (safeUnit * safeQty).toFixed(2);

    return [
      {
        id: directPayload.productId,
        productId: directPayload.productId,
        name: directPayload.name || "منتج",
        imageUrl:
          directPayload.imageUrl ?? "/images/product-details-package-main.png",
        unitPrice: safeUnit.toFixed(2),
        quantity: safeQty,
        subtotal,
        stock: safeQty,
        isAvailable: true,
      },
    ];
  }, [isDirectBuy, directPayload]);
  const items: CheckoutCartItemView[] = isDirectBuy
    ? directItems
    : Array.isArray(rawCart?.items)
      ? rawCart.items
      : [];

  const computedTotalAmount = React.useMemo(() => {
    if (!isDirectBuy) return rawCart?.totalAmount ?? "0.00";
    const sum = items.reduce(
      (acc, item) => acc + (Number(item.subtotal) || 0),
      0
    );
    return sum.toFixed(2);
  }, [isDirectBuy, items, rawCart?.totalAmount]);

  const cart: CheckoutCartView = {
    ...mockCart,
    ...rawCart,
    items,
    totalAmount: computedTotalAmount,
    totalItems: items.reduce((sum, item) => sum + (item.quantity || 1), 0),
  };

  const cartError =
    !mockMode && !isDirectBuy && cartQuery.isError
      ? normalizeApiError(cartQuery.error).userMessage
      : undefined;

  async function onSubmit(values: CheckoutSchemaValues) {
    setPaymentRetryNotice(null);

    const payload: CheckoutRequest = {
      deliveryAddress: values.deliveryAddress.trim(),
      deliveryAt: displayDateToIsoString(values.deliveryAt),
      notes: values.notes?.trim() ? values.notes.trim() : null,
      paymentMethod: values.paymentMethod,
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
    methods.setValue("cardNumber", "", { shouldValidate: false });
    methods.setValue("cardExpiry", "", { shouldValidate: false });
    methods.setValue("cardCvv", "", { shouldValidate: false });
    methods.setValue("contactPhone", "", { shouldValidate: false });

    try {
      const response = await mutation.mutateAsync({
        payload,
        previewTotal,
        clearStoreCartAfterSuccess:
          !isDirectBuy && !cart?.previewOnly && !mockMode,
      });

      if (isDirectBuy && typeof window !== "undefined") {
        try {
          window.sessionStorage.removeItem(DIRECT_CHECKOUT_STORAGE_KEY);
        } catch {
          // Ignore storage removal errors
        }
      }

      const redirectUrl = response.data.payment?.provider?.redirectUrl;
      if (!cart?.previewOnly && !mockMode && redirectUrl) {
        window.location.assign(redirectUrl);
        return;
      }

      if (!cart?.previewOnly && !mockMode && response.requiresPaymentRetry) {
        setPaymentRetryNotice(
          "تم إنشاء الطلب بنجاح، لكن مزود الدفع لم يُكمل العملية حالياً. يمكنك متابعة الطلب أو إعادة محاولة الدفع من صفحة حجوزاتي."
        );
      }

      setSuccessIsPreview(Boolean(cart?.previewOnly || mockMode));
      setSuccessOpen(true);

      if (!isDirectBuy) {
        await cartQuery.refetch();
      }
    } catch {
      // Error feedback is shown via mutation error state; unchanged retry keeps idempotency safety.
    }
  }

  const backendOrderTotal = Number(mutation.data?.data.order.totalAmount);
  const resolvedOrderTotal =
    Number.isFinite(backendOrderTotal) && backendOrderTotal > 0
      ? backendOrderTotal
      : undefined;

  return (
    <div className="relative min-h-[70vh] overflow-hidden bg-[#F6EBE5] px-4 py-8 sm:px-6 sm:py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[url('/images/checkout-bg.png')] bg-cover bg-center bg-no-repeat opacity-10"
      />

      <div className="relative z-10 mx-auto max-w-6xl">
        {paymentRetryNotice && (
          <div className="mb-5 rounded-2xl border border-amber-500/40 bg-amber-50 px-4 py-3 text-right text-sm font-medium text-amber-950">
            {paymentRetryNotice}
          </div>
        )}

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
                isDisabled={!mockMode && !isDirectBuy && cartQuery.isFetching}
                errorMessage={error?.userMessage ?? cartError}
                orderTotal={resolvedOrderTotal}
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