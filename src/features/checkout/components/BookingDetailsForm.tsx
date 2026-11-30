"use client";

import { CalendarCheck2, MapPin, Phone } from "lucide-react";
import { Controller, useFormContext } from "react-hook-form";
import type { CheckoutSchemaValues } from "../schemas/checkout.schema";
import { AdditionalServicesSection } from "./AdditionalServicesSection";
import { DatePickerInput } from "./DatePickerInput";
import { PrimaryServicesSection } from "./PrimaryServicesSection";

const FIELD_LABEL_CLASS =
  "block -mt-0.5 text-right font-['NizarCoconKurdishRegular'] text-[20px] font-light not-italic leading-none tracking-normal text-gray-dark-2";

function toIsoDate(displayDate: string): string | undefined {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(displayDate);
  if (!match) return undefined;
  const [, day, month, year] = match;
  return `${year}-${month}-${day}`;
}

export function BookingDetailsForm({ minimumDate }: { minimumDate: string }) {
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext<CheckoutSchemaValues>();
  const minimumDateIso = toIsoDate(minimumDate);

  return (
    <section
      className="space-y-6 text-right"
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

          <Controller
            name="deliveryAt"
            control={control}
            render={({ field }) => (
              <DatePickerInput
                value={field.value ?? ""}
                onChange={field.onChange}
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

          {errors.deliveryAt?.message ? (
            <span
              id="delivery-date-error"
              className="block text-xs font-medium text-danger"
            >
              {errors.deliveryAt.message}
            </span>
          ) : (
            <span id="delivery-date-guidance" className="sr-only">
              أقرب موعد متاح: {minimumDate || "—"}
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
              className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-gray"
              aria-hidden="true"
            />
            <input
              type="tel"
              inputMode="tel"
              autoComplete="off"
              {...register("contactPhone")}
              placeholder="رقم أحد أفراد العائلة أو منسق الصالة"
              className={`checkout-input flex h-12 w-full items-center rounded-[100px] border border-border bg-white pr-11 pl-4 text-right font-light text-gray-dark-2 transition-colors focus:border-berry focus:outline-none ${
                errors.contactPhone ? "checkout-input-error border-danger" : ""
              }`}
              aria-invalid={Boolean(errors.contactPhone)}
            />
          </span>
          {errors.contactPhone?.message && (
            <span className="block text-xs font-medium text-danger">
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
            className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-gray"
            aria-hidden="true"
          />
          <input
            type="text"
            autoComplete="off"
            {...register("deliveryAddress")}
            placeholder="رقم أحد أفراد العائلة أو منسق الصالة"
            className={`checkout-input flex h-12 w-full items-center rounded-[100px] border border-border bg-white pr-11 pl-4 text-right font-light text-gray-dark-2 transition-colors focus:border-berry focus:outline-none ${
              errors.deliveryAddress ? "checkout-input-error border-danger" : ""
            }`}
            aria-invalid={Boolean(errors.deliveryAddress)}
          />
        </span>
        {errors.deliveryAddress?.message && (
          <span className="block text-xs font-medium text-danger">
            {errors.deliveryAddress.message}
          </span>
        )}
      </label>

      <PrimaryServicesSection />
      <AdditionalServicesSection />
    </section>
  );
}
