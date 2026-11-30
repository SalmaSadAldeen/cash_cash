"use client";

import { Check } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";
import type {
  CheckoutSchemaValues,
  DeliveryServiceOption,
} from "../schemas/checkout.schema";

interface PrimaryServiceItem {
  value: DeliveryServiceOption;
  title: string;
  subtitle: string;
}

const PRIMARY_SERVICES: PrimaryServiceItem[] = [
  {
    value: "EVENT_DELIVERY",
    title: "توصيل لموقع الحفل",
    subtitle: "أجور إضافية تبدأ من 25 ل.س.ج",
  },
  {
    value: "SELF_PICKUP",
    title: "استلام ذاتي من المستودع",
    subtitle: "مجاني، لا يترتب عليه أجور إضافية",
  },
];

const SECTION_LABEL_CLASS =
  "block -mt-0.5 mb-3 text-right font-['NizarCoconKurdishRegular'] text-[15px] font-light not-italic leading-none tracking-normal text-gray-dark-2";

export function PrimaryServicesSection() {
  const {
    control,
    setValue,
    formState: { errors },
  } = useFormContext<CheckoutSchemaValues>();

  const selectedService = useWatch({
    control,
    name: "deliveryService",
  });

  function handleSelect(value: DeliveryServiceOption) {
    setValue("deliveryService", value, {
      shouldDirty: true,
      shouldTouch: true,
    });
  }

  return (
    <fieldset
      className="space-y-3 text-right"
      aria-invalid={Boolean(errors.deliveryService)}
    >
      <legend className={SECTION_LABEL_CLASS}>
        الخدمات الأساسية <b className="font-bold text-berry">*</b>
      </legend>

      <div
        role="radiogroup"
        aria-label="الخدمات الأساسية"
        className="grid gap-6 sm:grid-cols-2"
      >
        {PRIMARY_SERVICES.map((service) => {
          const isSelected = selectedService === service.value;

          return (
            <button
              key={service.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => handleSelect(service.value)}
              className={`relative z-10 flex min-h-[85px] w-full cursor-pointer select-none items-center gap-3 rounded-[24px] border bg-white px-4 py-3.5 text-right transition-all ${
                isSelected
                  ? "border-berry ring-1 ring-berry"
                  : "border-border hover:border-berry/50"
              }`}
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors ${
                  isSelected
                    ? "border-berry bg-berry text-white"
                    : "border-gray-light-2 bg-white text-transparent"
                }`}
              >
                <Check className="h-3 w-3 stroke-[3]" />
              </span>

              <span className="pointer-events-none min-w-0 flex-1 text-right">
                <b className="block text-sm font-bold text-gray-dark-2">
                  {service.title}
                </b>
                <small
                  className={`mt-1 block text-xs ${
                    isSelected ? "text-berry" : "text-gray"
                  }`}
                >
                  {service.subtitle}
                </small>
              </span>
            </button>
          );
        })}
      </div>

      {errors.deliveryService?.message && (
        <span className="block text-xs font-medium text-danger">
          {errors.deliveryService.message}
        </span>
      )}
    </fieldset>
  );
}