"use client";

import Image from "next/image";
import { Check, LoaderCircle, ShoppingBag, Star } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";
import type { CheckoutCartView } from "../types/checkout.types";
import type { CheckoutSchemaValues } from "../schemas/checkout.schema";

function money(value: number | string, currency: string) {
  const amount = Number(value);
  const unit = currency === "SYP" ? "ل.س.ج" : currency;
  return `${Number.isFinite(amount) ? amount.toLocaleString("ar-SY") : value} ${unit}`;
}

export function BookingSummaryCard({
  cart,
  isSubmitting,
  isDisabled = false,
  errorMessage,
  orderTotal,
}: {
  cart: CheckoutCartView;
  isSubmitting: boolean;
  isDisabled?: boolean;
  errorMessage?: string;
  orderTotal?: number;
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

  const pricing = cart.previewPricing;
  const deliveryFee =
    deliveryService === "SELF_PICKUP"
      ? 0
      : Number(pricing?.deliveryFee ?? 25);
  const assemblyFee = assemblyService ? Number(pricing?.assemblyFee ?? 1500) : 0;
  const photographyFee = photographyService
    ? Number(pricing?.photographyFee ?? 1500)
    : 0;
  const djFee = djService ? Number(pricing?.djFee ?? 1500) : 0;

  const itemDeposits = cart.items.map((item) => item.refundableDeposit);
  const refundableDeposit = pricing
    ? Number(pricing.refundableDeposit)
    : itemDeposits.every((amount) => amount !== undefined)
      ? itemDeposits.reduce((sum, amount) => sum + Number(amount), 0)
      : null;

  const totalDue =
    orderTotal ??
    (refundableDeposit === null
      ? null
      : Number(cart.totalAmount) +
        deliveryFee +
        assemblyFee +
        photographyFee +
        djFee +
        refundableDeposit);

  const currency = cart.currency;
  const unavailable = cart.items.some((item) => !item.isAvailable);

  return (
    <aside
      className="checkout-summary-card rounded-[24px] border border-border bg-white p-5 text-right sm:p-6"
      aria-labelledby="summary-title"
    >
      <h2
        id="summary-title"
        className="mb-5 flex items-center justify-start gap-1.5 text-xl font-bold text-berry-dark-2"
      >
        <span>ملخص الحجز</span>
        <span>({cart.items.length})</span>
      </h2>

      <div className="space-y-4">
        {cart.items.map((item) => (
          <article
            key={item.id}
            className="rounded-[20px] border border-border bg-white p-3"
          >
            <div className="flex items-start gap-3.5">
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-surface-tint">
                {item.imageUrl ? (
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    unoptimized
                    sizes="96px"
                    className="object-cover"
                  />
                ) : (
                  <div className="grid h-full place-items-center">
                    <ShoppingBag
                      className="h-6 w-6 text-berry"
                      aria-hidden="true"
                    />
                  </div>
                )}

                {item.kind && (
                  <span className="absolute top-2 right-2 rounded-[8px] bg-amber/25 px-2 py-0.5 text-[11px] font-bold text-amber-dark-2 backdrop-blur-[1px]">
                    {item.kind === "single" ? "قطعة" : "بكج"}
                  </span>
                )}
              </div>

              <div className="min-w-0 flex-1 text-right">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="truncate text-sm font-bold text-gray-dark-2">
                    {item.name}
                  </h3>
                  {typeof item.rating === "number" && (
                    <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-gray-dark-2">
                      <Star
                        className="h-3.5 w-3.5 fill-amber text-amber"
                        aria-hidden="true"
                      />
                      <span>{item.rating.toFixed(1)}</span>
                    </span>
                  )}
                </div>

                <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-gray">
                  <span>اللون</span>
                  {(item.colors ?? []).slice(0, 4).map((color, index) => (
                    <span
                      key={`${item.id}-${color}-${index}`}
                      aria-hidden="true"
                      className="inline-block h-3 w-3 rounded-full border border-border"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                  <span className="mx-0.5 text-gray">•</span>
                  <span>العدد: {item.quantity}</span>
                </div>

                <p className="mt-1.5 text-xs font-bold text-berry">
                  ابتداءً من {money(item.subtotal, currency)}
                </p>

                <p className="mt-1 text-xs font-semibold text-amber-dark-2">
                  التأمين المسترد{" "}
                  {item.refundableDeposit !== undefined
                    ? money(item.refundableDeposit, currency)
                    : "—"}
                </p>
              </div>
            </div>

            {!item.isAvailable && (
              <p className="mt-2 text-xs font-medium text-danger">
                هذا المنتج غير متاح حالياً
              </p>
            )}
          </article>
        ))}
      </div>

      <dl className="mt-5 space-y-3 border-t border-border pt-4 text-sm">
        <div className="flex items-center justify-between text-gray">
          <dt>قيمة إيجار القطع</dt>
          <dd dir="ltr" className="font-medium text-gray-dark-1">
            {money(cart.totalAmount, currency)}
          </dd>
        </div>
        <div className="flex items-center justify-between text-gray">
          <dt>أجور التوصيل</dt>
          <dd dir="ltr" className="font-medium text-gray-dark-1">
            {money(deliveryFee, currency)}
          </dd>
        </div>
        <div className="flex items-center justify-between text-gray">
          <dt>أجور التركيب</dt>
          <dd dir="ltr" className="font-medium text-gray-dark-1">
            {assemblyService
              ? money(assemblyFee, currency)
              : money(0, currency)}
          </dd>
        </div>
        <div className="flex items-center justify-between text-gray">
          <dt>أجور التصوير</dt>
          <dd dir="ltr" className="font-medium text-gray-dark-1">
            {photographyService
              ? money(photographyFee, currency)
              : money(0, currency)}
          </dd>
        </div>
        <div className="flex items-center justify-between text-gray">
          <dt>أجور الديجة</dt>
          <dd dir="ltr" className="font-medium text-gray-dark-1">
            {djService ? money(djFee, currency) : money(0, currency)}
          </dd>
        </div>
        <div className="flex items-center justify-between pt-1 font-['NizarCoconKurdishRegular'] text-[16px] font-bold not-italic leading-none tracking-normal text-amber-dark-2">
          <dt>إجمالي مبلغ التأمين المسترد:</dt>
          <dd dir="ltr">
            {refundableDeposit === null
              ? "—"
              : money(refundableDeposit, currency)}
          </dd>
        </div>
        <div className="flex flex-col items-start gap-1 border-t border-border pt-3 text-base font-bold text-gray-dark-2">
          <dt>الإجمالي المطلوب دفعه:</dt>
          <dd dir="ltr" className="text-lg font-bold text-berry">
            {totalDue === null ? "—" : money(totalDue, currency)}
          </dd>
        </div>
      </dl>
<div className="mt-4 flex min-h-[73px] w-full items-center justify-between gap-[15px] rounded-[44px] border border-success/55 bg-white px-6 py-3 text-right font-['NizarCoconKurdishRegular'] text-[16px] font-light not-italic leading-[1.45] tracking-normal text-success">
        <span className="flex-1 text-right">
          يرجعلك مبلغ التأمين (
          {refundableDeposit === null ? "—" : money(refundableDeposit, currency)}
          ) كاملاً خلال 24 ساعة من إعادة القطع سليمة.
        </span>
        <Check
          className="h-4 w-4 shrink-0 stroke-[2.25] text-success"
          aria-hidden="true"
        />
      </div>

      <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-xs leading-6 text-gray-dark-1">
        <input
          type="checkbox"
          {...register("acceptPolicy")}
          className="mt-1 h-4 w-4 shrink-0 rounded-[4px] accent-berry"
          aria-invalid={Boolean(errors.acceptPolicy)}
        />
        <span>
          أوافق على{" "}
          <span className="font-bold text-berry underline">
            سياسة التأجير والتأمين
          </span>{" "}
          وأتعهد بالحفاظ على القطع وإعادتها بالموعد المتفق عليه.
        </span>
      </label>

      {errors.acceptPolicy?.message && (
        <p role="alert" className="mt-1 text-xs font-medium text-danger">
          {errors.acceptPolicy.message}
        </p>
      )}
      {errorMessage && (
        <p
          role="alert"
          className="mt-3 rounded-xl border border-danger/30 bg-danger/5 p-3 text-sm text-danger"
        >
          {errorMessage}
        </p>
      )}
      {unavailable && (
        <p role="alert" className="mt-3 text-sm font-medium text-danger">
          يوجد منتج غير متاح في السلة.
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting || isDisabled || unavailable}
        className="mt-5 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[100px] bg-berry px-6 py-3.5 text-sm font-bold text-white transition hover:bg-berry-dark-1 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting && (
          <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
        )}
        <span>{isSubmitting ? "جارٍ تأكيد الحجز..." : "تأكيد الحجز الآن"}</span>
      </button>
    </aside>
  );
}
