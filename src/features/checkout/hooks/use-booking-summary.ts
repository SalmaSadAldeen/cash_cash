"use client";

import * as React from "react";
import { useFormContext, useWatch } from "react-hook-form";
import type { CheckoutCartView, CheckoutQuote } from "../types/checkout.types";
import type { CheckoutSchemaValues } from "../schemas/checkout.schema";

const DEMO_EXTRA_SERVICE_FEE = 1500;
const DEMO_DELIVERY_FEE = 25;

export interface SummaryServiceLine {
  key: string;
  name: string;
  amount?: number | string;
}

function getQuoteServiceLines(quote?: CheckoutQuote): SummaryServiceLine[] {
  if (!quote?.services) return [];

  if (Array.isArray(quote.services)) {
    return quote.services.map((service, index) => ({
      key: String(service.code ?? service.name ?? index),
      name: service.name ?? service.code ?? "خدمة",
      amount: service.amount,
    }));
  }

  return Object.entries(quote.services).map(([key, value]) => {
    const objectValue =
      typeof value === "object" && value !== null ? value : null;
    return {
      key,
      name: objectValue?.name ?? key,
      amount:
        objectValue?.amount ??
        (typeof value === "number" || typeof value === "string"
          ? value
          : undefined),
    };
  });
}

export function useBookingSummary({
  cart,
  quote,
}: {
  cart: CheckoutCartView;
  quote?: CheckoutQuote;
}) {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<CheckoutSchemaValues>();

  const [deliveryService, assemblyService, photographyService, djService] =
    useWatch({
      control,
      name: [
        "deliveryService",
        "assemblyService",
        "photographyService",
        "djService",
      ],
    });

  const currency = quote?.currency ?? cart.currency;
  const quoteServiceLines = React.useMemo(
    () => getQuoteServiceLines(quote),
    [quote]
  );

  const hasQuoteService = React.useCallback(
    (tokens: string[]) =>
      quoteServiceLines.some((line) => {
        const upper = line.key.toUpperCase();
        return tokens.some(
          (token) => upper.includes(token) || line.name.includes(token)
        );
      }),
    [quoteServiceLines]
  );

  const selectedPreviewServices = React.useMemo<SummaryServiceLine[]>(() => {
    const list: SummaryServiceLine[] = [];

    if (
      deliveryService === "EVENT_DELIVERY" &&
      !hasQuoteService(["DELIVERY", "توصيل"])
    ) {
      list.push({
        key: "selected-delivery",
        name: "أجور التوصيل",
        amount: DEMO_DELIVERY_FEE,
      });
    }

    if (
      assemblyService &&
      !hasQuoteService(["ASSEMBLY", "INSTALLATION", "تركيب"])
    ) {
      list.push({
        key: "selected-assembly",
        name: "فك وتركيب",
        amount: DEMO_EXTRA_SERVICE_FEE,
      });
    }

    if (
      photographyService &&
      !hasQuoteService(["PHOTOGRAPH", "تصوير"])
    ) {
      list.push({
        key: "selected-photography",
        name: "تصوير احترافي",
        amount: DEMO_EXTRA_SERVICE_FEE,
      });
    }

    if (djService && !hasQuoteService(["DJ", "ديجة"])) {
      list.push({
        key: "selected-dj",
        name: "DJ احترافي",
        amount: DEMO_EXTRA_SERVICE_FEE,
      });
    }

    return list;
  }, [
    assemblyService,
    deliveryService,
    djService,
    hasQuoteService,
    photographyService,
  ]);

  const serviceLines = React.useMemo(
    () => [...quoteServiceLines, ...selectedPreviewServices],
    [quoteServiceLines, selectedPreviewServices]
  );

  const previewExtraTotal = React.useMemo(
    () =>
      selectedPreviewServices.reduce(
        (sum, line) => sum + (Number(line.amount) || 0),
        0
      ),
    [selectedPreviewServices]
  );

  const productsAmount = quote
    ? Number(quote.productsAmount)
    : Number(cart.totalAmount);

  const servicesAmount =
    quote !== undefined
      ? Number(quote.servicesAmount) + previewExtraTotal
      : previewExtraTotal > 0
        ? previewExtraTotal
        : null;

  const totalAmount =
    quote !== undefined
      ? Number(quote.totalAmount) + previewExtraTotal
      : Number.isFinite(productsAmount) && previewExtraTotal > 0
        ? productsAmount + previewExtraTotal
        : Number.isFinite(productsAmount)
          ? productsAmount
          : null;

  const initialPayment =
    quote !== undefined
      ? Number(quote.initialPayment) + previewExtraTotal / 2
      : totalAmount !== null
        ? totalAmount / 2
        : null;

  const remainingAmount =
    quote !== undefined
      ? Number(quote.remainingAmount) + previewExtraTotal / 2
      : totalAmount !== null
        ? totalAmount / 2
        : null;

  const unavailable = React.useMemo(
    () => cart.items.some((item) => !item.isAvailable),
    [cart.items]
  );

  return {
    register,
    errors,
    currency,
    serviceLines,
    productsAmount,
    servicesAmount,
    totalAmount,
    initialPayment,
    remainingAmount,
    unavailable,
  };
}