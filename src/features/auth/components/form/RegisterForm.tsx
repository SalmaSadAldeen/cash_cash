"use client";

import Link from "next/link";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  registerSchema,
  type RegisterFormValues,
} from "../../schemas/auth-schema";
import { useRegister } from "../../hooks/use-register";
import { AuthShell } from "../AuthShell";
import { FormInput } from "../input/FormInput";
import { PasswordInput } from "../input/PasswordInput";
import { PhoneInput } from "../input/PhoneInput";
import { AppButton } from "@/shared/components/ui/app-button";
import { useCartMerge } from "@/features/cart/hooks/use-cart-merge";

export function RegisterForm() {
  const { mutate: submitRegister, isPending } = useRegister();
  const { mergeGuestCart } = useCartMerge();

  const {
    register,
    control,
    handleSubmit,
    setError,
    watch,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    },
  });

  const nameVal = watch("name");
  const emailVal = watch("email");
  const phoneVal = watch("phone");
  const passwordVal = watch("password");
  const confirmPasswordVal = watch("confirmPassword");

  const isFilled = Boolean(
    nameVal.trim() &&
      emailVal.trim() &&
      phoneVal.trim() &&
      passwordVal.length > 0 &&
      confirmPasswordVal.length > 0
  );

  const onSubmit = async (values: RegisterFormValues) => {
    try {
      await submitRegister(values, {
        onSuccess: async () => {
          await mergeGuestCart();
        },
        onError: (err) => {
          const fieldErrors = err.getFieldErrors();
          if (fieldErrors.name) setError("name", { message: fieldErrors.name });
          if (fieldErrors.email)
            setError("email", { message: fieldErrors.email });
          if (fieldErrors.phone)
            setError("phone", { message: fieldErrors.phone });
          if (fieldErrors.password)
            setError("password", { message: fieldErrors.password });

          if (err.code === "EMAIL_ALREADY_EXISTS" && !fieldErrors.email) {
            setError("email", { message: err.userMessage });
          }
        },
      });
    } catch {
      // تمت معالجة الخطأ عبر onError
    }
  };

  return (
    <AuthShell
      title="أهلاً بك معنا!"
      subtitle="أنشئ حسابك وابدأ بتنظيم مناسباتك بكل سهولة."
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-3.5 font-sans"
      >
        <FormInput
          label="الاسم"
          type="text"
          placeholder="الاسم"
          tinted={Boolean(nameVal && !errors.name)}
          error={errors.name?.message}
          {...register("name")}
        />

        <FormInput
          label="البريد الإلكتروني"
          type="email"
          placeholder="البريد الإلكتروني"
          tinted={Boolean(emailVal && !errors.email)}
          error={errors.email?.message}
          {...register("email")}
        />

        <Controller
          name="phone"
          control={control}
          render={({ field }) => (
            <PhoneInput
              label="رقم الهاتف"
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              tinted={Boolean(field.value && !errors.phone)}
              error={errors.phone?.message}
              disabled={isPending}
            />
          )}
        />

        <PasswordInput
          label="كلمة المرور"
          placeholder="كلمة المرور"
          error={errors.password?.message}
          {...register("password")}
        />

        <PasswordInput
          label="تأكيد كلمة المرور"
          placeholder="تأكيد كلمة المرور"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        <div className="pt-2">
          <AppButton
            type="submit"
            disabled={isPending}
            isLoading={isPending}
            loadingText="جاري إنشاء الحساب..."
            className={!isFilled ? "bg-gray hover:bg-gray" : ""}
          >
            إنشاء الحساب
          </AppButton>
        </div>

        <p className="pt-1 text-center text-xs text-gray">
          لديك حساب بالفعل؟{" "}
          <Link href="/login" className="font-bold text-berry hover:underline">
            تسجيل الدخول
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}