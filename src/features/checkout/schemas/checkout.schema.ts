import { z } from "zod";

export function parseDisplayDate(value: string): Date | null {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value.trim());
  if (!match) return null;
  const [, dayText, monthText, yearText] = match;
  const day = Number(dayText);
  const month = Number(monthText);
  const year = Number(yearText);
  const date = new Date(year, month - 1, day, 12, 0, 0);
  return date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
    ? date
    : null;
}

export function displayDateToIsoString(value: string): string {
  const parsed = parseDisplayDate(value);
  return parsed ? parsed.toISOString() : value.trim();
}

function isValidCardExpiry(value: string): boolean {
  const trimmed = value.trim();
  const match = /^(0[1-9]|1[0-2])\/(\d{2}|\d{4})$/.exec(trimmed);
  if (!match) return false;

  const month = Number(match[1]);
  const rawYear = Number(match[2]);
  const year = match[2].length === 2 ? 2000 + rawYear : rawYear;

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  if (year < currentYear || year > currentYear + 20) return false;
  if (year === currentYear && month < currentMonth) return false;
  return true;
}

export const checkoutSchema = z
  .object({
    deliveryAt: z
      .string()
      .trim()
      .refine((value) => {
        const date = parseDisplayDate(value);
        if (!date) return false;
        const now = Date.now();
        const minAllowed = now + 24 * 60 * 60 * 1000;
        const maxAllowed = now + 90 * 24 * 60 * 60 * 1000;
        return date.getTime() >= minAllowed && date.getTime() <= maxAllowed;
      }, "يرجى اختيار تاريخ صالح بين 24 ساعة و90 يوماً من الآن."),
    contactPhone: z
      .string()
      .trim()
      .min(6, "يرجى إدخال رقم للتواصل يوم المناسبة.")
      .max(25, "رقم التواصل طويل جداً."),
    deliveryAddress: z
      .string()
      .trim()
      .min(5, "يرجى إدخال العنوان.")
      .max(500, "يجب ألا يتجاوز العنوان 500 حرف."),
    paymentMethod: z.enum(["CARD", "CASH_ON_DELIVERY"]),
    cardNumber: z.string().trim(),
    cardExpiry: z.string().trim(),
    cardCvv: z.string().trim(),
    deliveryService: z.enum(["EVENT_DELIVERY", "SELF_PICKUP"]),
    assemblyService: z.boolean(),
    photographyService: z.boolean(),
    djService: z.boolean(),
    notes: z.string().trim().max(500),
    acceptPolicy: z
      .boolean()
      .refine((value) => value, "يجب الموافقة على سياسة التأجير والتأمين."),
  })
  .superRefine((values, ctx) => {
    if (values.paymentMethod !== "CARD") return;

    const cleanCard = values.cardNumber.replace(/\s+/g, "");
    if (!/^\d{12,19}$/.test(cleanCard)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["cardNumber"],
        message: "يرجى إدخال رقم بطاقة صحيح.",
      });
    }

    if (!isValidCardExpiry(values.cardExpiry)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["cardExpiry"],
        message: "يرجى إدخال تاريخ انتهاء البطاقة بصيغة MM/YY.",
      });
    }

    if (!/^\d{3,4}$/.test(values.cardCvv)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["cardCvv"],
        message: "يرجى إدخال رمز الأمان (3 أو 4 أرقام).",
      });
    }
  });

export type CheckoutSchemaValues = z.infer<typeof checkoutSchema>;
export type DeliveryServiceOption = CheckoutSchemaValues["deliveryService"];