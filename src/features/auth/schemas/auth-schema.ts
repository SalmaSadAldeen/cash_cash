import { z } from "zod";


const emailSchema = z
  .string()
  .trim()
  .min(1, "البريد الإلكتروني مطلوب.")
  .max(254, "البريد الإلكتروني يجب ألا يتجاوز 254 حرفاً.")
  .email("يرجى إدخال بريد إلكتروني صحيح.")
  .transform((val) => val.toLowerCase());

const passwordSchema = z
  .string()
  .min(8, "يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.")
  .max(72, "كلمة المرور يجب ألا تتجاوز 72 حرفاً.")
  .regex(/[A-Za-z]/, "يجب أن تحتوي كلمة المرور على حرف واحد على الأقل.")
  .regex(/\d/, "يجب أن تحتوي كلمة المرور على رقم واحد على الأقل.");


const nameSchema = z
  .string()
  .trim()
  .min(2, "الاسم يجب أن يكون حرفين على الأقل.")
  .max(100, "الاسم يجب ألا يتجاوز 100 حرف.");


const phoneSchema = z
  .string()
  .trim()
  .min(1, "رقم الهاتف مطلوب.")
  .regex(
    /^\+[1-9]\d{1,14}$/,
    "يرجى إدخال رقم هاتف صحيح بصيغة دولية مثل +963912345678."
  );


export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "كلمة المرور مطلوبة."),
});


export const registerSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    phone: phoneSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, "يرجى تأكيد كلمة المرور."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "كلمتا المرور غير متطابقتين.",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});


export const verifyCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .min(4, "يرجى إدخال رمز التحقق كاملاً.")
    .max(8, "رمز التحقق غير صحيح.")
    .regex(/^\d+$/, "يجب أن يحتوي الرمز على أرقام فقط."),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;
export type VerifyCodeFormValues = z.infer<typeof verifyCodeSchema>;
