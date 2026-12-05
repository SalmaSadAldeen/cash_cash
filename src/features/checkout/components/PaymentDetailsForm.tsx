"use client";

import * as React from "react";
import { CreditCard } from "lucide-react";
import { useFormContext } from "react-hook-form";
import type { CheckoutSchemaValues } from "../schemas/checkout.schema";

const FIELD_LABEL_CLASS =
  "block -mt-0.5 text-right font-['NizarCoconKurdishRegular'] text-[20px] font-light not-italic leading-none tracking-normal text-[#1A1A1A]";

const SAFE_DIGITS_INPUT_CLASS =
  "checkout-input flex h-12 w-full items-center rounded-[100px] border bg-white px-4 text-left font-[system-ui,sans-serif] text-[15px] font-medium text-[#1A1A1A] tabular-nums [font-variant-numeric:lining-nums] transition-all placeholder:font-[system-ui,sans-serif] placeholder:font-normal placeholder:text-[#6E6568] hover:border-[#A56881] focus:border-[#803E5A] focus:outline-none focus:ring-1 focus:ring-[#803E5A]";

const SAFE_DIGITS_ERROR_CLASS =
  "block text-xs font-medium text-danger font-[system-ui,sans-serif] tabular-nums [font-variant-numeric:lining-nums]";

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
    setValue,
    trigger,
    formState: { errors },
  } = useFormContext<CheckoutSchemaValues>();

  const cardNumberReg = register("cardNumber");
  const cardExpiryReg = register("cardExpiry");
  const cardCvvReg = register("cardCvv");

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCardNumberInput(e.target.value);
    setValue("cardNumber", formatted, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
    void trigger("cardNumber");
  };

  const handleCardExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCardExpiryInput(e.target.value);
    setValue("cardExpiry", formatted, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
    void trigger("cardExpiry");
  };

  const handleCardCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCvvInput(e.target.value);
    setValue("cardCvv", formatted, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
    void trigger("cardCvv");
  };

  return (
    <section
      className="space-y-6 text-right font-['NizarCoconKurdishRegular']"
      aria-labelledby="payment-details-title"
    >
      <h2
        id="payment-details-title"
        className="flex items-center gap-2 text-[22px] font-bold leading-none text-[#290517]"
      >
        <CreditCard
          className="h-5 w-5 shrink-0 text-[#5F123A]"
          aria-hidden="true"
        />
        <span>معلومات الدفع</span>
      </h2>

      <div className="grid items-start gap-5 sm:grid-cols-2">
        <label className="flex flex-col gap-3">
          <span className={FIELD_LABEL_CLASS}>
            رقم البطاقة <b className="font-bold text-[#803E5A]">*</b>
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
            تاريخ انتهاء البطاقة <b className="font-bold text-[#803E5A]">*</b>
          </span>
          <input
            type="text"
            inputMode="numeric"
            dir="ltr"
            autoComplete="off"
            {...cardExpiryReg}
            onChange={handleCardExpiryChange}
            placeholder="MM/YYYY أو MM/YY"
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

      <label className="flex flex-col gap-3">
        <span className={FIELD_LABEL_CLASS}>
          رمز الأمان (CVV) <b className="font-bold text-[#803E5A]">*</b>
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
    </section>
  );
}