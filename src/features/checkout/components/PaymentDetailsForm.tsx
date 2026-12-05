"use client";

import { CreditCard } from "lucide-react";
import { useFormContext } from "react-hook-form";
import type { CheckoutSchemaValues } from "../schemas/checkout.schema";

const FIELD_LABEL_CLASS =
  "block -mt-0.5 text-right text-[15px] font-light not-italic leading-none tracking-normal text-gray-dark-2";

export function PaymentDetailsForm() {
  const {
    register,
    formState: { errors },
  } = useFormContext<CheckoutSchemaValues>();

  return (
    <section
      className="space-y-6 text-right"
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

      <div className="grid items-start gap-5 sm:grid-cols-2">
        <label className="flex flex-col gap-3">
          <span className={FIELD_LABEL_CLASS}>
            رقم البطاقة <b className="font-bold text-berry">*</b>
          </span>
          <input
            type="text"
            inputMode="numeric"
            autoComplete="off"
            {...register("cardNumber")}
            placeholder="1234 5678 9012 3456"
            className={`checkout-input flex h-12 w-full items-center rounded-[100px] border border-border bg-white px-4 text-right font-light text-gray-dark-2 transition-colors focus:border-berry focus:outline-none ${
              errors.cardNumber ? "checkout-input-error border-danger" : ""
            }`}
            aria-invalid={Boolean(errors.cardNumber)}
          />
          {errors.cardNumber?.message && (
            <span className="block text-xs font-medium text-danger">
              {errors.cardNumber.message}
            </span>
          )}
        </label>

        <label className="flex flex-col gap-3">
          <span className={FIELD_LABEL_CLASS}>
            تاريخ انتهاء البطاقة <b className="font-bold text-berry">*</b>
          </span>
          <input
            type="text"
            inputMode="numeric"
            autoComplete="off"
            {...register("cardExpiry")}
            placeholder="MM/YY"
            className={`checkout-input flex h-12 w-full items-center rounded-[100px] border border-border bg-white px-4 text-right font-light text-gray-dark-2 transition-colors focus:border-berry focus:outline-none ${
              errors.cardExpiry ? "checkout-input-error border-danger" : ""
            }`}
            aria-invalid={Boolean(errors.cardExpiry)}
          />
          {errors.cardExpiry?.message && (
            <span className="block text-xs font-medium text-danger">
              {errors.cardExpiry.message}
            </span>
          )}
        </label>
      </div>

      <label className="flex flex-col gap-3">
        <span className={FIELD_LABEL_CLASS}>
          رمز الأمان (CVV) <b className="font-bold text-berry">*</b>
        </span>
        <input
          type="password"
          inputMode="numeric"
          autoComplete="off"
          {...register("cardCvv")}
          placeholder="123"
          className={`checkout-input flex h-12 w-full items-center rounded-[100px] border border-border bg-white px-4 text-right font-light text-gray-dark-2 transition-colors focus:border-berry focus:outline-none ${
            errors.cardCvv ? "checkout-input-error border-danger" : ""
          }`}
          aria-invalid={Boolean(errors.cardCvv)}
        />
        {errors.cardCvv?.message && (
          <span className="block text-xs font-medium text-danger">
            {errors.cardCvv.message}
          </span>
        )}
      </label>
    </section>
  );
}