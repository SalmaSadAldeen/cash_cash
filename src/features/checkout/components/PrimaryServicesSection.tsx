"use client";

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
  "block -mt-0.5 text-right font-['NizarCoconKurdishRegular',sans-serif] text-[20px] font-light not-italic leading-none tracking-normal text-[#1A1A1A]";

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
      className="space-y-3 text-right font-['NizarCoconKurdishRegular',sans-serif]"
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
              className={`relative z-10 flex min-h-[85px] w-full cursor-pointer select-none flex-row-reverse items-center justify-end gap-4 rounded-[24px] border bg-white px-5 py-4 text-right transition-all ${
                isSelected
                  ? "border-[#803E5A] ring-1 ring-[#803E5A]"
                  : "border-[#E5DCE0] hover:border-[#A56881]"
              }`}
            >
              <span className="pointer-events-none min-w-0 flex-1 text-right">
                <b className="block font-['NizarCoconKurdishRegular',sans-serif] text-[16px] font-bold not-italic leading-[1.3] tracking-[0%] text-[#1A1A1A]">
                  {service.title}
                </b>
                <small
                  className={`mt-1 block font-['NizarCoconKurdishRegular',sans-serif] text-[14px] font-light not-italic leading-[1.3] tracking-[0%] ${
                    isSelected ? "text-[#A56881]" : "text-[#6E6568]"
                  }`}
                >
                  {service.subtitle}
                </small>
              </span>

              <span
                aria-hidden="true"
                className={`pointer-events-none flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                  isSelected
                    ? "border-[#803E5A] bg-white"
                    : "border-[#9A9497] bg-white"
                }`}
              >
                {isSelected && (
                  <span className="h-2.5 w-2.5 rounded-full bg-[#803E5A]" />
                )}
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