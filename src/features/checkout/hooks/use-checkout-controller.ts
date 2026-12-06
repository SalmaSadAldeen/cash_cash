"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { normalizeApiError } from "@/shared/lib/api-error";
import {
  DIRECT_CHECKOUT_STORAGE_KEY,
  type DirectCheckoutPayload,
} from "@/features/product/hooks/useProductSelection";
import {
  addCartItem,
  fetchCart,
  updateCartItem,
} from "../../cart/api/cart.api";
import { useCheckout } from "./use-checkout";
import {
  checkoutSchema,
  displayDateToIsoString,
  type CheckoutSchemaValues,
} from "../schemas/checkout.schema";
import type {
  CheckoutCartItemView,
  CheckoutCartView,
  CheckoutPendingPayment,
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

const PENDING_PAYMENT_STORAGE_KEY = "kashkash_checkout_pending_payment";

function clearPendingPayment() {
  try {
    window.sessionStorage.removeItem(PENDING_PAYMENT_STORAGE_KEY);
  } catch {
    // Ignore storage cleanup errors.
  }
}

function subscribeDirectCheckout(onStoreChange: () => void) {
  if (typeof window === "undefined") return () => undefined;
  window.addEventListener("storage", onStoreChange);
  return () => window.removeEventListener("storage", onStoreChange);
}

function getDirectCheckoutSnapshot() {
  if (typeof window === "undefined") return "";
  return window.sessionStorage.getItem(DIRECT_CHECKOUT_STORAGE_KEY) ?? "";
}

function getServerDirectCheckoutSnapshot() {
  return "";
}

export function useCheckoutController(isDirectBuy = false) {
  const {
    cartQuery,
    mutation,
    paymentVerificationMutation,
    minimumDeliveryDate,
  } = useCheckout(isDirectBuy);
  const resetMutation = mutation.reset;
  const [successOpen, setSuccessOpen] = React.useState(false);
  const [paymentVerificationError, setPaymentVerificationError] =
    React.useState<string | null>(null);
  const [pendingPayment, setPendingPayment] =
    React.useState<CheckoutPendingPayment | null>(null);
  React.useEffect(() => resetMutation(), [resetMutation]);

  const directPayloadKey = React.useSyncExternalStore(
    subscribeDirectCheckout,
    getDirectCheckoutSnapshot,
    getServerDirectCheckoutSnapshot,
  );

  const directPayload = React.useMemo<DirectCheckoutPayload | null>(() => {
    if (!isDirectBuy || !directPayloadKey) return null;
    try {
      const parsed = JSON.parse(
        directPayloadKey,
      ) as Partial<DirectCheckoutPayload>;
      if (typeof parsed.productId !== "number") return null;
      return {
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
        productType: parsed.productType,
      };
    } catch {
      return null;
    }
  }, [directPayloadKey, isDirectBuy]);

  const methods = useForm<CheckoutSchemaValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      ...initialValues,
      deliveryAt: directPayload?.deliveryDate ?? initialValues.deliveryAt,
      notes: directPayload?.notes ?? initialValues.notes,
    },
    mode: "onSubmit",
    reValidateMode: "onSubmit",
  });

  React.useEffect(() => {
    if (!directPayload) return;
    if (directPayload.deliveryDate && !methods.getValues("deliveryAt")) {
      methods.setValue("deliveryAt", directPayload.deliveryDate, {
        shouldDirty: false,
      });
    }
    if (directPayload.notes && !methods.getValues("notes")) {
      methods.setValue("notes", directPayload.notes, {
        shouldDirty: false,
      });
    }
  }, [directPayload, methods]);

  const rawCart = isDirectBuy ? undefined : cartQuery.data;

  const directItems: CheckoutCartItemView[] = React.useMemo(() => {
    if (!isDirectBuy || !directPayload) return [];
    const cleanedPrice = Number(
      String(directPayload.unitPrice ?? 0).replace(/[^0-9.-]/g, ""),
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
        productType: directPayload.productType,
      },
    ];
  }, [isDirectBuy, directPayload]);

  const items: CheckoutCartItemView[] = React.useMemo(
    () =>
      isDirectBuy
        ? directItems
        : Array.isArray(rawCart?.items)
          ? rawCart.items
          : [],
    [isDirectBuy, directItems, rawCart],
  );

  const computedTotalAmount = React.useMemo(() => {
    if (!isDirectBuy) return rawCart?.totalAmount ?? "0.00";
    const sum = items.reduce(
      (acc, item) => acc + (Number(item.subtotal) || 0),
      0,
    );
    return sum.toFixed(2);
  }, [isDirectBuy, items, rawCart?.totalAmount]);

  const cart: CheckoutCartView = React.useMemo(
    () => ({
      id: rawCart?.id ?? null,
      items,
      totalAmount: computedTotalAmount,
      totalItems: items.reduce((sum, item) => sum + (item.quantity || 1), 0),
      currency: isDirectBuy
        ? (directPayload?.currency ?? "SYP")
        : (rawCart?.currency ?? "SYP"),
      updatedAt: rawCart?.updatedAt,
    }),
    [rawCart, items, computedTotalAmount, isDirectBuy, directPayload?.currency],
  );

  const mutationError = mutation.error
    ? normalizeApiError(mutation.error)
    : null;
  const cartError =
    !isDirectBuy && cartQuery.isError
      ? normalizeApiError(cartQuery.error).userMessage
      : undefined;

  const checkoutErrorDetails = mutationError?.details
    ?.map((detail) => detail.issue || detail.message)
    .filter((message): message is string => Boolean(message));

  const checkoutErrorMessage = paymentVerificationError
    ? paymentVerificationError
    : mutationError
      ? [mutationError.userMessage, ...(checkoutErrorDetails ?? [])]
          .filter(
            (message, index, messages) =>
              Boolean(message) && messages.indexOf(message) === index,
          )
          .join(" — ")
      : cartError;

  const onSubmit = React.useCallback(
    async (values: CheckoutSchemaValues) => {
      setPaymentVerificationError(null);
      mutation.reset();
      clearPendingPayment();

      const payload: CheckoutRequest = {
        deliveryAddress: values.deliveryAddress.trim(),
        deliveryAt: displayDateToIsoString(values.deliveryAt),
        notes: values.notes?.trim() ? values.notes.trim() : null,
        paymentMethod: values.paymentMethod,
      };

      try {
        if (isDirectBuy && directPayload) {
          const desiredQuantity =
            directPayload.quantity > 0 ? directPayload.quantity : 1;
          const currentCart = await fetchCart();
          const existingItem = currentCart.items?.find(
            (item) => item.productId === directPayload.productId,
          );

          if (!existingItem) {
            await addCartItem({
              productId: directPayload.productId,
              quantity: desiredQuantity,
            });
          } else if (existingItem.quantity !== desiredQuantity) {
            await updateCartItem(existingItem.id, { quantity: desiredQuantity });
          }
        }

        const response = await mutation.mutateAsync({
          payload,
          clearStoreCartAfterSuccess: !isDirectBuy,
        });

        const { order, payment } = response.data;
        const isPaid = payment?.status?.toLowerCase() === "paid";

        if (isDirectBuy && typeof window !== "undefined") {
          try {
            window.sessionStorage.removeItem(DIRECT_CHECKOUT_STORAGE_KEY);
          } catch {
            // Ignore storage removal errors
          }
        }

        if (values.paymentMethod === "CASH_ON_DELIVERY" || isPaid) {
          clearPendingPayment();
          setSuccessOpen(true);
          return;
        }

        if (values.paymentMethod === "CARD" && payment && !isPaid) {
          setPendingPayment({
            orderId: order.id,
            paymentId: payment.id,
            method: "CARD",
            orderStatus: order.status,
            totalAmount: String(order.totalAmount),
            currency: payment.currency || order.currency || "SYP",
            paymentStatus: payment.status,
            paidAmount: String(payment.paidAmount ?? "0"),
            remainingAmount: String(order.remainingAmount ?? order.totalAmount),
          });
          return;
        }
      } catch (caught) {
        const apiError = normalizeApiError(caught);
        const verificationFailed = paymentVerificationMutation.isPending === false && mutation.isPending === false;
        if (verificationFailed && paymentVerificationMutation.error) {
          setPaymentVerificationError(apiError.userMessage);
        } else {
          const fieldErrors = apiError.getFieldErrors();
          for (const [field, message] of Object.entries(fieldErrors)) {
            if (
              field === "deliveryAddress" ||
              field === "deliveryAt" ||
              field === "notes" ||
              field === "paymentMethod"
            ) {
              methods.setError(field as keyof CheckoutSchemaValues, {
                type: "server",
                message,
              });
            }
          }
        }
      } finally {
        methods.setValue("cardNumber", "", { shouldValidate: false });
        methods.setValue("cardExpiry", "", { shouldValidate: false });
        methods.setValue("cardCvv", "", { shouldValidate: false });
      }
    },
    [directPayload, isDirectBuy, methods, mutation, paymentVerificationMutation],
  );

  const onVerifyCardPayment = React.useCallback(async () => {
    if (!pendingPayment) return;

    setPaymentVerificationError(null);
    const values = methods.getValues();
    const cleanCard = values.cardNumber.replace(/\s+/g, "");
    let hasError = false;

    if (!/^\d{12,19}$/.test(cleanCard)) {
      methods.setError("cardNumber", { type: "manual", message: "يرجى إدخال رقم بطاقة صحيح." });
      hasError = true;
    }
    const expiryMatch = values.cardExpiry.trim().match(/^(\d{2})\/(\d{2}|\d{4})$/);
    const expiryMonth = expiryMatch ? Number(expiryMatch[1]) : 0;
    const expiryYear = expiryMatch
      ? (expiryMatch[2].length === 2 ? 2000 + Number(expiryMatch[2]) : Number(expiryMatch[2]))
      : 0;
    const now = new Date();
    const expiryIsValid = Boolean(expiryMatch) && expiryMonth >= 1 && expiryMonth <= 12 && expiryYear >= now.getFullYear() && (expiryYear > now.getFullYear() || expiryMonth >= now.getMonth() + 1);
    if (!expiryIsValid) {
      methods.setError("cardExpiry", { type: "manual", message: "يرجى إدخال تاريخ انتهاء البطاقة بصيغة MM/YY أو MM/YYYY." });
      hasError = true;
    }
    if (!/^\d{3,4}$/.test(values.cardCvv)) {
      methods.setError("cardCvv", { type: "manual", message: "يرجى إدخال رمز الأمان (3 أو 4 أرقام)." });
      hasError = true;
    }
    if (hasError) return;

    try {
      const result = await paymentVerificationMutation.mutateAsync({
        orderId: pendingPayment.orderId,
        paymentId: pendingPayment.paymentId,
        providerReference: pendingPayment.providerReference,
      });
      if (result.payment.status?.toLowerCase() === "paid") {
        clearPendingPayment();
        setPendingPayment(null);
        setSuccessOpen(true);
      } else {
        setPaymentVerificationError("لم يتم تأكيد الدفع بعد. يرجى المحاولة مرة أخرى.");
      }
    } catch (caught) {
      setPaymentVerificationError(normalizeApiError(caught).userMessage);
    } finally {
      methods.setValue("cardNumber", "", { shouldValidate: false });
      methods.setValue("cardExpiry", "", { shouldValidate: false });
      methods.setValue("cardCvv", "", { shouldValidate: false });
    }
  }, [methods, paymentVerificationMutation, pendingPayment]);

  const onBackFromCardPayment = React.useCallback(() => {
    setPendingPayment(null);
    setPaymentVerificationError(null);
    methods.setValue("cardNumber", "", { shouldValidate: false });
    methods.setValue("cardExpiry", "", { shouldValidate: false });
    methods.setValue("cardCvv", "", { shouldValidate: false });
  }, [methods]);

  return {
    methods,
    cart,
    items,
    isCartLoading: !isDirectBuy && cartQuery.isLoading,
    isSummaryDisabled:
      (!isDirectBuy && cartQuery.isFetching) ||
      (isDirectBuy && items.length === 0),
    minimumDeliveryDate,
    quote: undefined,
    quoteLoading: false,
    quoteError: undefined,
    checkoutErrorMessage,
    isSubmitting: mutation.isPending || paymentVerificationMutation.isPending,
    successOpen,
    setSuccessOpen,
    onSubmit,
    pendingPayment,
    paymentVerificationError,
    onVerifyCardPayment,
    onBackFromCardPayment,
  };
}