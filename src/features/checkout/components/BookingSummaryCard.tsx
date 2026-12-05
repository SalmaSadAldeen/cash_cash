"use client";

import Image from "next/image";
import { LoaderCircle, ShoppingBag, Star } from "lucide-react";
import { useBookingSummary } from "../hooks/use-booking-summary";
import type { CheckoutCartView, CheckoutQuote } from "../types/checkout.types";

function formatMoney(
  value: number | string | null | undefined,
  currency: string
) {
  if (value === null || value === undefined || value === "") return "—";
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  const unit = currency === "SYP" ? "ل.س.ج" : currency || "ل.س.ج";
  return `${amount.toLocaleString("ar-SY")} ${unit}`;
}

function getItemBadgeLabel(item: CheckoutCartView["items"][number]) {
  if (item.productType === "READY_MADE_PACKAGE" || item.kind === "package") {
    return "بكج";
  }
  if (item.productType === "INDIVIDUAL_ITEMS" || item.kind === "single") {
    return "قطعة";
  }
  return null;
}

export function BookingSummaryCard({
  cart,
  isSubmitting,
  isDisabled = false,
  errorMessage,
  quote,
  quoteLoading = false,
  quoteError,
}: {
  cart: CheckoutCartView;
  isSubmitting: boolean;
  isDisabled?: boolean;
  errorMessage?: string;
  quote?: CheckoutQuote;
  quoteLoading?: boolean;
  quoteError?: string;
}) {
  const {
    register,
    errors,
    currency,
    serviceLines,
    productsAmount,
    totalAmount,
    initialPayment,
    remainingAmount,
    unavailable,
  } = useBookingSummary({ cart, quote });

  const itemsCount = Array.isArray(cart.items) ? cart.items.length : 0;

  return (
    <aside
      className="checkout-summary-card box-border flex w-full max-w-[559px] flex-col items-center gap-[27px] rounded-[24px] border-[0.8px] border-[rgba(95,18,58,0.14)] bg-[#FFFFFF] px-4 py-6 text-right font-['NizarCoconKurdishRegular',sans-serif] shadow-[0px_10px_30px_rgba(41,5,23,0.06)] sm:px-8"
      aria-labelledby="summary-title"
    >
      <div className="flex w-full flex-col items-start gap-[12px]">
        <h2
          id="summary-title"
          className="flex h-[32px] w-full flex-row items-center justify-start gap-[10px] text-[24px] font-bold leading-[32px] text-[#290517]"
        >
          <span>ملخص الحجز</span>
          <span>({itemsCount})</span>
        </h2>

        <div className="flex w-full flex-col items-start gap-[12px]">
          {cart.items.map((item, idx) => {
            const badgeLabel = getItemBadgeLabel(item);
            const rawQty = Number(item.quantity);
            const quantity = Number.isFinite(rawQty) && rawQty > 0 ? rawQty : 1;

            return (
              <article
                key={item.id ?? item.productId ?? idx}
                className="box-border flex min-h-[83px] w-full flex-row items-center justify-between gap-[12px] rounded-[24px] border border-[#D8D8D8] bg-[#FFFFFF] p-[8px]"
              >
                <div className="flex min-w-0 flex-1 flex-row items-center gap-[12px]">
                  <div className="relative h-[65px] w-[81px] shrink-0 overflow-hidden rounded-[16px] bg-surface-tint">
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.name || "منتج"}
                        fill
                        unoptimized
                        sizes="81px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="grid h-full place-items-center">
                        <ShoppingBag
                          className="h-5 w-5 text-[#5F123A]"
                          aria-hidden="true"
                        />
                      </div>
                    )}
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col items-start justify-center gap-[6px] px-1 text-right">
                    <div className="flex flex-wrap items-center gap-[8px]">
                      <h3 className="truncate text-[16px] font-bold leading-[21px] text-[#1A1A1A]">
                        {item.name || "—"}
                      </h3>
                      {badgeLabel && (
                        <span className="inline-flex h-[22px] items-center justify-center rounded-[100px] border border-[#F9DBAD] bg-[#FCB43E] px-[8px] py-[4px] text-[12px] font-light leading-[16px] text-[#F1F1F1]">
                          {badgeLabel}
                        </span>
                      )}
                      {typeof item.rating === "number" &&
                        Number.isFinite(item.rating) && (
                          <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-[#1A1A1A]">
                            <Star
                              className="h-3.5 w-3.5 fill-amber text-amber"
                              aria-hidden="true"
                            />
                            <span>{item.rating.toFixed(1)}</span>
                          </span>
                        )}
                    </div>

                    <p className="text-[16px] font-light leading-[21px] text-[#6E6568]">
                      الكمية; {quantity}
                    </p>

                    {item.isAvailable === false && (
                      <p className="text-xs font-medium text-danger">
                        هذا المنتج غير متاح حالياً
                      </p>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <dl className="box-border flex w-full flex-col items-stretch gap-[12px] border-t-[0.8px] border-dashed border-[#B1B1B1] pt-[14px]">
        <div className="flex min-h-[21px] w-full items-center justify-between gap-2 text-[16px] font-light not-italic leading-none tracking-[0%] text-[#6E6568]">
          <dt className="min-h-[21px] w-full max-w-[99px]">قيمة إيجار القطع</dt>
          <dd
            dir="ltr"
            className="min-h-[21px] min-w-[76px] whitespace-nowrap text-left"
          >
            {formatMoney(productsAmount, currency)}
          </dd>
        </div>

        {serviceLines.map((service) => (
          <div
            key={service.key}
            className="flex min-h-[21px] w-full items-center justify-between gap-2 text-[16px] font-light not-italic leading-none tracking-[0%] text-[#6E6568]"
          >
            <dt>{service.name || "—"}</dt>
            <dd dir="ltr" className="min-w-[76px] whitespace-nowrap text-left">
              {formatMoney(service.amount, currency)}
            </dd>
          </div>
        ))}

        {quoteLoading && (
          <p className="text-xs font-medium not-italic leading-none text-[#6E6568]">
            جارٍ تحديث إجمالي الحجز...
          </p>
        )}
        {quoteError && (
          <p role="alert" className="text-xs font-medium text-danger">
            تعذر تحديث الإجمالي: {quoteError}
          </p>
        )}

        <div className="box-border flex w-full flex-col items-stretch gap-[24px] border-t border-[#B1B1B1] pt-[12px]">
          <div className="flex min-h-[27px] w-full items-center justify-between gap-3">
            <dt className="min-h-[27px] w-full max-w-[257px] text-[20px] font-bold not-italic leading-none tracking-[0%] text-[#1A1A1A]">
              إجمالي المبلغ:
            </dt>
            <dd
              dir="ltr"
              className="min-h-[27px] min-w-[100px] whitespace-nowrap text-right text-[20px] font-bold not-italic leading-none tracking-[0%] text-[#5F123A]"
            >
              {formatMoney(totalAmount, currency)}
            </dd>
          </div>

          <div className="flex min-h-[27px] w-full items-center justify-between gap-3">
            <dt className="min-h-[27px] w-full max-w-[257px] text-[20px] font-bold not-italic leading-none tracking-[0%] text-[#1A1A1A]">
              الدفعة الأولى (50%) عند التثبيت
            </dt>
            <dd
              dir="ltr"
              className="min-h-[27px] min-w-[100px] whitespace-nowrap text-right text-[20px] font-bold not-italic leading-none tracking-[0%] text-[#5F123A]"
            >
              {formatMoney(initialPayment, currency)}
            </dd>
          </div>

          <div className="flex min-h-[27px] w-full items-center justify-between gap-3">
            <dt className="min-h-[27px] w-full max-w-[247px] text-[20px] font-bold not-italic leading-none tracking-[0%] text-[#1A1A1A]">
              الدفعة الثانية (50%) عند الإرجاع
            </dt>
            <dd
              dir="ltr"
              className="min-h-[27px] min-w-[100px] whitespace-nowrap text-right text-[20px] font-bold not-italic leading-none tracking-[0%] text-[#5F123A]"
            >
              {formatMoney(remainingAmount, currency)}
            </dd>
          </div>
        </div>
      </dl>

      <label className="flex w-full cursor-pointer items-start gap-2.5 text-xs leading-6 text-gray-dark-1">
        <input
          type="checkbox"
          {...register("acceptPolicy")}
          className="mt-1 h-4 w-4 shrink-0 rounded-[4px] accent-berry"
          aria-invalid={Boolean(errors.acceptPolicy)}
        />
        <span>
          أوافق على{" "}
          <span className="font-bold text-berry underline">
            سياسة التأجير
          </span>{" "}
          وأتعهد بالحفاظ على القطع وإعادتها بالموعد المتفق عليه.
        </span>
      </label>

      {errors.acceptPolicy?.message && (
        <p role="alert" className="w-full text-xs font-medium text-danger">
          {errors.acceptPolicy.message}
        </p>
      )}
      {errorMessage && (
        <p
          role="alert"
          className="w-full rounded-xl border border-danger/30 bg-danger/5 p-3 text-sm text-danger"
        >
          {errorMessage}
        </p>
      )}
      {unavailable && (
        <p role="alert" className="w-full text-sm font-medium text-danger">
          يوجد منتج غير متاح في السلة.
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting || isDisabled || unavailable}
        className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[100px] bg-berry px-6 py-3.5 text-sm font-bold text-white transition hover:bg-berry-dark-1 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting && (
          <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
        )}
        <span>{isSubmitting ? "جارٍ تأكيد الحجز..." : "تأكيد الحجز الآن"}</span>
      </button>
    </aside>
  );
}