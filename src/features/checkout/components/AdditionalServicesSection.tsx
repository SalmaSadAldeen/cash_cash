"use client";

import { useFormContext, useWatch } from "react-hook-form";
import type { CheckoutSchemaValues } from "../schemas/checkout.schema";

const SERVICES = [
  { name: "assemblyService", label: "فك وتركيب" },
  { name: "photographyService", label: "تصوير احترافي" },
  { name: "djService", label: "ديجة احترافي" },
] as const;

const SECTION_LABEL_CLASS =
  "block -mt-0.5 text-right font-['NizarCoconKurdishRegular'] text-[20px] font-light not-italic leading-none tracking-normal text-gray-dark-2";

export function AdditionalServicesSection() {
  const { register, control } = useFormContext<CheckoutSchemaValues>();
  const [assemblyService, photographyService, djService] = useWatch({
    control,
    name: ["assemblyService", "photographyService", "djService"],
  });

  const checkedMap = {
    assemblyService: Boolean(assemblyService),
    photographyService: Boolean(photographyService),
    djService: Boolean(djService),
  };

  return (
    <section
      aria-labelledby="additional-services-title"
      className="space-y-3 text-right"
    >
      <h3 id="additional-services-title" className={SECTION_LABEL_CLASS}>
        الخدمات الإضافية
        <span className="font-light text-gray">( اختياري)</span>
      </h3>

      <div className="space-y-2.5">
        {SERVICES.map((service) => {
          const checked = checkedMap[service.name];

          return (
            <label
              key={service.name}
              className={`flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-[100px] border bg-white px-5 py-2.5 text-sm transition-colors ${
                checked
                  ? "border-berry ring-1 ring-berry"
                  : "border-border hover:border-berry/50"
              }`}
            >
              <span className="flex items-center gap-2.5 font-semibold text-gray-dark-2">
                <input
                  type="checkbox"
                  {...register(service.name)}
                  className="h-4 w-4 rounded-[4px] accent-berry"
                />
                <span>{service.label}</span>
              </span>

              <span dir="ltr" className="shrink-0 font-bold text-berry">
                1500 ل.س.ج
              </span>
            </label>
          );
        })}
      </div>
    </section>
  );
}