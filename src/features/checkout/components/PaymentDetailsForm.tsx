"use client";

import * as React from "react";
import { CreditCard } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";
import type { CheckoutSchemaValues } from "../schemas/checkout.schema";

const SECTION_FONT_CLASS = "font-['NizarCoconKurdishRegular']";

const FIELD_LABEL_CLASS =
  "block -mt-0.5 text-right font-['NizarCoconKurdishRegular'] text-[20px] font-light not-italic leading-none tracking-normal text-gray-dark-2";

const SAFE_DIGITS_INPUT_CLASS =
  "checkout-input flex h-12 w-full items-center rounded-[100px] border bg-white px-4 text-right font-[system-ui,sans-serif] text-[15px] font-medium text-[#1A1A1A] tabular-nums [font-variant-numeric:lining-nums] transition-all placeholder:font-normal placeholder:text-[#8E8589] hover:border-[#A56881] focus:border-[#803E5A] focus:outline-none focus:ring-1 focus:ring-[#803E5A]";

const SAFE_DIGITS_ERROR_CLASS =
  "block text-right text-xs font-medium text-danger font-[system-ui,sans-serif] tabular-nums [font-variant-numeric:lining-nums]";

function formatCardNumberInput(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 19);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
}

function formatCardExpiryInput(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 6);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

function formatCvvInput(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, 4);
}

export function PaymentDetailsForm() {
  const {
    register,
    control,
    setValue,
    clearErrors,
    formState: { errors },
  } = useFormContext<CheckoutSchemaValues>();

  const cardNumberReg = register("cardNumber");
  const cardExpiryReg = register("cardExpiry");
  const cardCvvReg = register("cardCvv");
  const paymentMethod = useWatch({ control, name: "paymentMethod" });

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCardNumberInput(e.target.value);
    setValue("cardNumber", formatted, {
      shouldDirty: true,
      shouldTouch: true,
    });
    // الأخطاء بتطلع بس عند تأكيد الحجز؛ لما يعدّل بنشيل خطأ هالحقل
    clearErrors("cardNumber");
  };

  const handleCardExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCardExpiryInput(e.target.value);
    setValue("cardExpiry", formatted, {
      shouldDirty: true,
      shouldTouch: true,
    });
    // الأخطاء بتطلع بس عند تأكيد الحجز؛ لما يعدّل بنشيل خطأ هالحقل
    clearErrors("cardExpiry");
  };

  const handleCardCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCvvInput(e.target.value);
    setValue("cardCvv", formatted, {
      shouldDirty: true,
      shouldTouch: true,
    });
    // الأخطاء بتطلع بس عند تأكيد الحجز؛ لما يعدّل بنشيل خطأ هالحقل
    clearErrors("cardCvv");
  };

  return (
    <section
      className={`space-y-6 text-right ${SECTION_FONT_CLASS}`}
      aria-labelledby="payment-details-title"
    >
      <h2
        id="payment-details-title"
        className="flex items-center gap-2 text-lg font-bold text-berry-dark-2"
      >
        <CreditCard
          className="h-5 w-5 shrink-0 text-berry-dark-2"
          aria-hidden="true"
        />
        <span>معلومات الدفع</span>
      </h2>

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className={`${FIELD_LABEL_CLASS} mb-3`}>طريقة الدفع</legend>
        {(
          [
            ["CARD", "بطاقة بنكية"],
            ["CASH_ON_DELIVERY", "الدفع عند الاستلام"],
          ] as const
        ).map(([method, label]) => (
          <label
            key={method}
            className={`flex h-12 cursor-pointer items-center gap-3 rounded-[100px] border px-4 text-right text-[15px] font-light transition-all hover:border-[#A56881] ${
              paymentMethod === method
                ? "border-[#803E5A] bg-[#803E5A]/5 text-[#5F123A]"
                : "border-[#E5DCE0] bg-white text-[#1A1A1A]"
            }`}
          >
            <input
              type="radio"
              value={method}
              {...register("paymentMethod")}
              className="h-4 w-4 accent-[#803E5A]"
            />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>

      {paymentMethod === "CARD" && (
        <>
          <div className="grid items-start gap-5 sm:grid-cols-2">
            <label className="flex flex-col gap-3">
              <span className={FIELD_LABEL_CLASS}>
                رقم البطاقة <b className="font-bold text-berry">*</b>
              </span>
              <input
                type="text"
                inputMode="numeric"
                dir="ltr"
                autoComplete="off"
                {...cardNumberReg}
                onChange={handleCardNumberChange}
                placeholder="1234 5678 9012 3456"
                className={`${SAFE_DIGITS_INPUT_CLASS} ${
                  errors.cardNumber
                    ? "checkout-input-error border-danger focus:border-danger focus:ring-danger"
                    : "border-[#E5DCE0]"
                }`}
                aria-invalid={Boolean(errors.cardNumber)}
              />
              {errors.cardNumber?.message && (
                <span className={SAFE_DIGITS_ERROR_CLASS}>
                  {errors.cardNumber.message}
                </span>
              )}
            </label>

            <label className="flex flex-col gap-3">
              <span className={FIELD_LABEL_CLASS}>
                تاريخ انتهاء البطاقة{" "}
                <b className="font-bold text-berry">*</b>
              </span>
              <input
                type="text"
                inputMode="numeric"
                dir="ltr"
                autoComplete="off"
                {...cardExpiryReg}
                onChange={handleCardExpiryChange}
                placeholder="MM/YY"
                className={`${SAFE_DIGITS_INPUT_CLASS} ${
                  errors.cardExpiry
                    ? "checkout-input-error border-danger focus:border-danger focus:ring-danger"
                    : "border-[#E5DCE0]"
                }`}
                aria-invalid={Boolean(errors.cardExpiry)}
              />
              {errors.cardExpiry?.message && (
                <span className={SAFE_DIGITS_ERROR_CLASS}>
                  {errors.cardExpiry.message}
                </span>
              )}
            </label>
          </div>

          <div className="grid items-start gap-5 sm:grid-cols-2">
            <label className="flex flex-col gap-3">
              <span className={FIELD_LABEL_CLASS}>
                رمز الأمان (CVV) <b className="font-bold text-berry">*</b>
              </span>
              <input
                type="text"
                inputMode="numeric"
                dir="ltr"
                autoComplete="off"
                {...cardCvvReg}
                onChange={handleCardCvvChange}
                placeholder="123"
                className={`${SAFE_DIGITS_INPUT_CLASS} ${
                  errors.cardCvv
                    ? "checkout-input-error border-danger focus:border-danger focus:ring-danger"
                    : "border-[#E5DCE0]"
                }`}
                aria-invalid={Boolean(errors.cardCvv)}
              />
              {errors.cardCvv?.message && (
                <span className={SAFE_DIGITS_ERROR_CLASS}>
                  {errors.cardCvv.message}
                </span>
              )}
            </label>
          </div>
        </>
      )}
    </section>
  );
}