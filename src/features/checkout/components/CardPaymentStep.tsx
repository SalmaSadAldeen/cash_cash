"use client";

import * as React from "react";
import { CreditCard, LoaderCircle, ShieldCheck } from "lucide-react";
import { useFormContext } from "react-hook-form";
import type { CheckoutPendingPayment } from "../types/checkout.types";
import type { CheckoutSchemaValues } from "../schemas/checkout.schema";

const INPUT_CLASS =
  "checkout-input flex h-12 w-full items-center rounded-[24px] border-[1.5px] bg-white px-4 text-right font-[system-ui,sans-serif] text-[15px] font-medium text-[#1A1A1A] tabular-nums transition-all placeholder:text-[#8E8589] focus:border-[#803E5A] focus:outline-none focus:ring-1 focus:ring-[#803E5A]";

export function CardPaymentStep({
  pendingPayment,
  isVerifying,
  errorMessage,
  onVerify,
  onBack,
}: {
  pendingPayment: CheckoutPendingPayment;
  isVerifying: boolean;
  errorMessage?: string | null;
  onVerify: () => void;
  onBack: () => void;
}) {
  const {
    register,
    setValue,
    clearErrors,
    formState: { errors },
  } = useFormContext<CheckoutSchemaValues>();

  const formatCardNumber = (raw: string) =>
    raw.replace(/\D/g, "").slice(0, 19).replace(/(\d{4})(?=\d)/g, "$1 ");
  const formatExpiry = (raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, 6);
    return digits.length <= 2 ? digits : `${digits.slice(0, 2)}/${digits.slice(2)}`;
  };

  return (
    <section className="mx-auto w-full max-w-[620px] rounded-[24px] border-[1.5px] border-[#E5DCE0] bg-white p-5 text-right font-['NizarCoconKurdishRegular',sans-serif] sm:p-8">
      <div className="flex items-center gap-3">
        <span className="grid h-12 w-12 place-items-center rounded-[24px] bg-[#803E5A]/10 text-[#803E5A]">
          <ShieldCheck className="h-6 w-6" aria-hidden="true" />
        </span>
        <div>
          <h1 className="text-[22px] font-bold text-[#290517]">تأكيد الدفع بالبطاقة</h1>
          <p className="mt-1 text-sm text-[#6E6568]">الطلب #{pendingPayment.orderId}</p>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        <label className="flex flex-col gap-2">
          <span className="text-[18px] text-gray-dark-2">رقم البطاقة <b className="text-berry">*</b></span>
          <input
            type="text"
            inputMode="numeric"
            dir="ltr"
            autoComplete="off"
            {...register("cardNumber")}
            onChange={(event) => {
              setValue("cardNumber", formatCardNumber(event.target.value), { shouldDirty: true, shouldTouch: true });
              clearErrors("cardNumber");
            }}
            placeholder="1234 5678 9012 3456"
            className={`${INPUT_CLASS} ${errors.cardNumber ? "border-danger" : "border-[#E5DCE0]"}`}
            aria-invalid={Boolean(errors.cardNumber)}
          />
          {errors.cardNumber?.message && <span role="alert" className="text-xs text-danger">{errors.cardNumber.message}</span>}
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-2">
            <span className="text-[18px] text-gray-dark-2">تاريخ الانتهاء <b className="text-berry">*</b></span>
            <input
              type="text"
              inputMode="numeric"
              dir="ltr"
              autoComplete="off"
              {...register("cardExpiry")}
              onChange={(event) => {
                setValue("cardExpiry", formatExpiry(event.target.value), { shouldDirty: true, shouldTouch: true });
                clearErrors("cardExpiry");
              }}
              placeholder="MM/YY"
              className={`${INPUT_CLASS} ${errors.cardExpiry ? "border-danger" : "border-[#E5DCE0]"}`}
              aria-invalid={Boolean(errors.cardExpiry)}
            />
            {errors.cardExpiry?.message && <span role="alert" className="text-xs text-danger">{errors.cardExpiry.message}</span>}
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-[18px] text-gray-dark-2">رمز الأمان (CVV) <b className="text-berry">*</b></span>
            <input
              type="password"
              inputMode="numeric"
              dir="ltr"
              autoComplete="off"
              {...register("cardCvv")}
              onChange={(event) => {
                setValue("cardCvv", event.target.value.replace(/\D/g, "").slice(0, 4), { shouldDirty: true, shouldTouch: true });
                clearErrors("cardCvv");
              }}
              placeholder="123"
              className={`${INPUT_CLASS} ${errors.cardCvv ? "border-danger" : "border-[#E5DCE0]"}`}
              aria-invalid={Boolean(errors.cardCvv)}
            />
            {errors.cardCvv?.message && <span role="alert" className="text-xs text-danger">{errors.cardCvv.message}</span>}
          </label>
        </div>
      </div>

      {errorMessage && (
        <p role="alert" className="mt-5 rounded-[24px] border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">
          {errorMessage}
        </p>
      )}

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={onBack}
          disabled={isVerifying}
          className="h-12 rounded-[24px] border-[1.5px] border-[#E5DCE0] bg-white text-sm font-bold text-[#5F123A] disabled:opacity-60"
        >
          رجوع
        </button>
        <button
          type="button"
          onClick={onVerify}
          disabled={isVerifying}
          className="flex h-12 items-center justify-center gap-2 rounded-[24px] bg-berry px-6 text-sm font-bold text-white disabled:cursor-wait disabled:opacity-60"
        >
          {isVerifying ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <CreditCard className="h-4 w-4" aria-hidden="true" />}
          <span>{isVerifying ? "جارٍ التحقق من الدفع..." : "تأكيد الدفع"}</span>
        </button>
      </div>
    </section>
  );
}
