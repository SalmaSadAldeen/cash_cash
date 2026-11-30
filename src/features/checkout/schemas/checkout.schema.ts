import { z } from "zod";

function parseDisplayDate(value: string): Date | null {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (!match) return null;
  const [, dayText, monthText, yearText] = match;
  const day = Number(dayText);
  const month = Number(monthText);
  const year = Number(yearText);
  const date = new Date(year, month - 1, day, 12);
  return date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
    ? date
    : null;
}

export const checkoutSchema = z.object({
  deliveryAt: z
    .string()
    .trim()
    .refine((value) => {
      const date = parseDisplayDate(value);
      if (!date) return false;
      const now = Date.now();
      return (
        date.getTime() >= now + 24 * 60 * 60 * 1000 &&
        date.getTime() <= now + 90 * 24 * 60 * 60 * 1000
      );
    }, "يرجى اختيار تاريخ صالح بين 24 ساعة و90 يوماً من الآن."),
  contactPhone: z
    .string()
    .trim()
    .min(1, "يرجى إدخال رقم للتواصل يوم المناسبة."),
  deliveryAddress: z
    .string()
    .trim()
    .min(5, "يرجى إدخال العنوان.")
    .max(500, "يجب ألا يتجاوز العنوان 500 حرف."),
  deliveryService: z.enum(["EVENT_DELIVERY", "SELF_PICKUP"]),
  assemblyService: z.boolean(),
  photographyService: z.boolean(),
  djService: z.boolean(),
  cardNumber: z.string().trim().min(1, "يرجى إدخال رقم البطاقة."),
  cardExpiry: z
    .string()
    .trim()
    .refine(
      (value) => parseDisplayDate(value) !== null,
      "يرجى إدخال التاريخ بصيغة dd/mm/yyyy."
    ),
  cardCvv: z.string().trim().min(1, "يرجى إدخال رمز الأمان."),
  acceptPolicy: z
    .boolean()
    .refine((value) => value, "يجب الموافقة على سياسة التأجير والتأمين."),
});

export type CheckoutSchemaValues = z.infer<typeof checkoutSchema>;
export type DeliveryServiceOption = CheckoutSchemaValues["deliveryService"];