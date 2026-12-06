"use client";

import * as React from "react";
import { CalendarCheck2, MapPin, Phone } from "lucide-react";
import { Controller, useFormContext } from "react-hook-form";
import type { CheckoutSchemaValues } from "../schemas/checkout.schema";
import { AdditionalServicesSection } from "./AdditionalServicesSection";
import { DatePickerInput } from "./DatePickerInput";
import { PrimaryServicesSection } from "./PrimaryServicesSection";

const SECTION_FONT_CLASS = "font-['NizarCoconKurdishRegular']";

const FIELD_LABEL_CLASS =
  "block -mt-0.5 text-right font-['NizarCoconKurdishRegular'] text-[20px] font-light not-italic leading-none tracking-normal text-gray-dark-2";

const FIELD_INPUT_CLASS =
  "checkout-input flex h-12 w-full items-center rounded-[100px] border border-[#E5DCE0] bg-white pr-11 pl-4 text-right text-[15px] text-[#1A1A1A] transition-all placeholder:font-['NizarCoconKurdishRegular'] placeholder:text-[15px] placeholder:font-light placeholder:text-[#8E8589] hover:border-[#A56881] focus:border-[#803E5A] focus:ring-1 focus:ring-[#803E5A] focus:outline-none";

const FIELD_ERROR_CLASS =
  "block text-xs font-medium text-danger font-[system-ui,sans-serif] tabular-nums [font-variant-numeric:lining-nums]";

const SAFE_DIGITS_CLASS =
  "font-[system-ui,sans-serif] font-medium text-[#1A1A1A] tabular-nums [font-variant-numeric:lining-nums]";

function toIsoDate(displayDate: string): string | undefined {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(displayDate);
  if (!match) return undefined;
  const [, day, month, year] = match;
  return `${year}-${month}-${day}`;
}

function sanitizePhoneInput(raw: string): string {
  const hasLeadingPlus = raw.trimStart().startsWith("+");
  const digits = raw.replace(/\D/g, "").slice(0, 15);
  return hasLeadingPlus ? `+${digits}` : digits;
}

export function BookingDetailsForm({ minimumDate }: { minimumDate: string }) {
  const {
    control,
    register,
    setValue,
    clearErrors,
    formState: { errors },
  } = useFormContext<CheckoutSchemaValues>();

  const minimumDateIso = toIsoDate(minimumDate);

  const contactPhoneReg = register("contactPhone");
  const deliveryAddressReg = register("deliveryAddress");

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const sanitized = sanitizePhoneInput(e.target.value);
    setValue("contactPhone", sanitized, {
      shouldDirty: true,
      shouldTouch: true,
    });
    // الأخطاء بتطلع بس عند تأكيد الحجز؛ لما يعدّل بنشيل خطأ هالحقل
    clearErrors("contactPhone");
  };

  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue("deliveryAddress", e.target.value, {
      shouldDirty: true,
      shouldTouch: true,
    });
    // الأخطاء بتطلع بس عند تأكيد الحجز؛ لما يعدّل بنشيل خطأ هالحقل
    clearErrors("deliveryAddress");
  };

  return (
    <section
      className={`space-y-6 text-right ${SECTION_FONT_CLASS}`}
      aria-labelledby="booking-details-title"
    >
      <h2
        id="booking-details-title"
        className="flex items-center gap-2 text-lg font-bold text-berry-dark-2"
      >
        <CalendarCheck2
          className="h-5 w-5 shrink-0 text-berry-dark-2"
          aria-hidden="true"
        />
        <span>معلومات الحجز</span>
      </h2>

      <div className="grid items-start gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-3">
          <span className={FIELD_LABEL_CLASS}>
            تاريخ المناسبة <b className="font-bold text-berry">*</b>
          </span>

          <div dir="ltr" className={SAFE_DIGITS_CLASS}>
            <Controller
              name="deliveryAt"
              control={control}
              render={({ field }) => (
                <DatePickerInput
                  value={field.value ?? ""}
                  onChange={(nextValue) => {
                    field.onChange(nextValue);
                    clearErrors("deliveryAt");
                  }}
                  minDate={minimumDateIso}
                  placeholder="dd/mm/yyyy"
                  hasError={Boolean(errors.deliveryAt)}
                  ariaInvalid={Boolean(errors.deliveryAt)}
                  ariaDescribedBy={
                    errors.deliveryAt
                      ? "delivery-date-error"
                      : "delivery-date-guidance"
                  }
                />
              )}
            />
          </div>

          {errors.deliveryAt?.message ? (
            <span id="delivery-date-error" className={FIELD_ERROR_CLASS}>
              {errors.deliveryAt.message}
            </span>
          ) : (
            <span id="delivery-date-guidance" className="sr-only">
              أقرب موعد متاح:{" "}
              <span dir="ltr" className={SAFE_DIGITS_CLASS}>
                {minimumDate || "—"}
              </span>
            </span>
          )}
        </div>

        <label className="flex flex-col gap-3">
          <span className={FIELD_LABEL_CLASS}>
            رقم إضافي للتواصل يوم المناسبة{" "}
            <b className="font-bold text-berry">*</b>
          </span>
          <span className="relative block w-full">
            <Phone
              className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-[#8E8589]"
              aria-hidden="true"
            />
            <input
              type="tel"
              inputMode="tel"
              dir="ltr"
              autoComplete="off"
              {...contactPhoneReg}
              onChange={handlePhoneChange}
              placeholder="رقم أحد أفراد العائلة أو منسق الصالة"
              className={`${FIELD_INPUT_CLASS} ${SAFE_DIGITS_CLASS} ${
                errors.contactPhone ? "checkout-input-error border-danger" : ""
              }`}
              aria-invalid={Boolean(errors.contactPhone)}
            />
          </span>
          {errors.contactPhone?.message && (
            <span className={FIELD_ERROR_CLASS}>
              {errors.contactPhone.message}
            </span>
          )}
        </label>
      </div>

      <label className="flex flex-col gap-3">
        <span className={FIELD_LABEL_CLASS}>
          العنوان <b className="font-bold text-berry">*</b>
        </span>
        <span className="relative block w-full">
          <MapPin
            className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-[#8E8589]"
            aria-hidden="true"
          />
          <input
            type="text"
            autoComplete="off"
            {...deliveryAddressReg}
            onChange={handleAddressChange}
            placeholder="المدينة، الحي، اسم الصالة أو العنوان التفصيلي"
            className={`${FIELD_INPUT_CLASS} ${SECTION_FONT_CLASS} ${
              errors.deliveryAddress ? "checkout-input-error border-danger" : ""
            }`}
            aria-invalid={Boolean(errors.deliveryAddress)}
          />
        </span>
        {errors.deliveryAddress?.message && (
          <span className={FIELD_ERROR_CLASS}>
            {errors.deliveryAddress.message}
          </span>
        )}
      </label>

      <PrimaryServicesSection />
      <AdditionalServicesSection />
    </section>
  );
}