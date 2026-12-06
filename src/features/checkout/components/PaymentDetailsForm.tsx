"use client";

import { CreditCard } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";
import type { CheckoutSchemaValues } from "../schemas/checkout.schema";

const SECTION_FONT_CLASS = "font-['NizarCoconKurdishRegular']";

const FIELD_LABEL_CLASS =
  "block -mt-0.5 text-right font-['NizarCoconKurdishRegular'] text-[20px] font-light not-italic leading-none tracking-normal text-gray-dark-2";

export function PaymentDetailsForm() {
  const { register, control } = useFormContext<CheckoutSchemaValues>();
  const paymentMethod = useWatch({ control, name: "paymentMethod" });

  return (
    <section
      className={`space-y-6 text-right ${SECTION_FONT_CLASS}`}
      aria-labelledby="payment-details-title"
    >
      <h2
        id="payment-details-title"
        className="flex items-center gap-2 text-lg font-bold text-berry-dark-2"
      >
        <CreditCard className="h-5 w-5 shrink-0 text-berry-dark-2" aria-hidden="true" />
        <span>معلومات الدفع</span>
      </h2>

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className={`${FIELD_LABEL_CLASS} mb-3`}>طريقة الدفع</legend>
        {([
          ["CARD", "بطاقة بنكية"],
          ["CASH_ON_DELIVERY", "الدفع عند الاستلام"],
        ] as const).map(([method, label]) => (
          <label
            key={method}
            className={`flex h-12 cursor-pointer items-center gap-3 rounded-[24px] border-[1.5px] px-4 text-right text-[15px] font-light transition-all hover:border-[#A56881] ${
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
    </section>
  );
}