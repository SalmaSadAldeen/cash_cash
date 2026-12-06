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

function isValidContactPhone(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  // يسمح فقط بالأرقام ومسافات/شرطات اختيارية أو بادئة + في البداية
  if (!/^\+?[\d\s\-()]+$/.test(trimmed)) return false;
  const digitsOnly = trimmed.replace(/\D/g, "");
  return digitsOnly.length >= 7 && digitsOnly.length <= 15;
}

function normalizeExpiryParts(
  value: string,
): { month: number; year: number } | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  const slashMatch = /^(0?[1-9]|1[0-2])\s*\/\s*(\d{2}|\d{4})$/.exec(trimmed);
  if (slashMatch) {
    const month = Number(slashMatch[1]);
    const year =
      slashMatch[2].length === 2
        ? 2000 + Number(slashMatch[2])
        : Number(slashMatch[2]);
    return { month, year };
  }

  const digitsOnly = trimmed.replace(/\D/g, "");
  if (digitsOnly.length === 4) {
    const month = Number(digitsOnly.slice(0, 2));
    const year = 2000 + Number(digitsOnly.slice(2, 4));
    if (month >= 1 && month <= 12) {
      return { month, year };
    }
  }

  if (digitsOnly.length === 6) {
    const month = Number(digitsOnly.slice(0, 2));
    const year = Number(digitsOnly.slice(2, 6));
    if (month >= 1 && month <= 12) {
      return { month, year };
    }
  }

  return null;
}

function isValidCardExpiry(value: string): boolean {
  const parsed = normalizeExpiryParts(value);
  if (!parsed) return false;

  const { month, year } = parsed;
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
      .min(7, "يرجى إدخال رقم هاتف صحيح للتواصل يوم المناسبة.")
      .max(25, "رقم التواصل طويل جداً.")
      .refine(
        isValidContactPhone,
        "يرجى إدخال رقم هاتف صحيح مكوّن من 7 إلى 15 رقماً.",
      ),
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
      .refine((value) => value, "يجب الموافقة على سياسة التأجير."),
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
        message: "يرجى إدخال تاريخ انتهاء البطاقة بصيغة MM/YY أو MM/YYYY.",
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
