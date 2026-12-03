import { z } from "zod";

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "الاسم يجب أن يكون حرفين على الأقل")
    .max(100, "الاسم طويل جداً (الحد الأقصى 100 حرف)"),
  email: z
    .string()
    .trim()
    .min(1, "البريد الإلكتروني مطلوب")
    .email("صيغة البريد الإلكتروني غير صحيحة"),
  phone: z
    .string()
    .trim()
    .regex(/^\+9639\d{8}$/, "رقم الهاتف يجب أن يبدأ بـ +963 9 ويتكون من 9 أرقام"),
  currentPassword: z.string().optional(),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;