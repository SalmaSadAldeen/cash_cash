"use client";

import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginFormValues } from "../../schemas/auth-schema";
import { useLogin } from "../../hooks/use-login";
import { AuthShell } from "../AuthShell";
import { FormInput } from "../input/FormInput";
import { PasswordInput } from "../input/PasswordInput";
import { AppButton } from "@/shared/components/ui/app-button";
import { ApiError } from "@/shared/lib/api-error";

export function LoginForm() {
  const { mutate: submitLogin, isPending } = useLogin();

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: { email: "", password: "" },
  });

  const watchedValues = useWatch({ control });
  const emailVal = watchedValues.email ?? "";
  const passwordVal = watchedValues.password ?? "";

  const isFilled = Boolean(emailVal.trim() && passwordVal.length > 0);

  const onSubmit = async (values: LoginFormValues) => {
    try {
      await submitLogin(values, {
        onError: (err) => {
          if (err instanceof ApiError) {
            const fieldErrors = err.getFieldErrors();
            if (fieldErrors.email) {
              setError("email", { message: fieldErrors.email });
            }
            if (fieldErrors.password) {
              setError("password", { message: fieldErrors.password });
            }
            if (!fieldErrors.email && !fieldErrors.password) {
              setError("password", { message: err.userMessage });
            }
          }
        },
      });
    } catch {
      // تمت معالجة الخطأ عبر onError
    }
  };

  return (
    <AuthShell
      title="مرحباً بعودتك!"
      subtitle="سجّل دخولك وابدأ بتجهيز تفاصيل مناسباتك القادمة."
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex w-full max-w-[400px] flex-col gap-[32px] font-sans"
      >
        <div className="flex flex-col gap-4">
          <FormInput
            label="البريد الإلكتروني"
            type="email"
            placeholder="البريد الإلكتروني"
            tinted={Boolean(emailVal && !errors.email)}
            error={errors.email?.message}
            {...register("email")}
          />

          <div className="space-y-2">
            <PasswordInput
              label="كلمة المرور"
              placeholder="كلمة المرور"
              error={errors.password?.message}
              {...register("password")}
            />
            {/* <div className="flex justify-end px-1">
              <Link
                href="/forgot-password"
                className="text-xs font-normal text-berry hover:underline"
              >
                نسيان كلمة المرور؟
              </Link>
            </div> */}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <AppButton
            type="submit"
            disabled={isPending}
            isLoading={isPending}
            loadingText="جاري تسجيل الدخول..."
            className={!isFilled ? "bg-gray hover:bg-gray" : ""}
          >
            تسجيل الدخول
          </AppButton>

          <p className="pt-1 text-center text-xs text-gray">
            ليس لديك حساب؟{" "}
            <Link
              href="/register"
              className="font-bold text-berry hover:underline"
            >
              أنشئ حساباً
            </Link>
          </p>
        </div>
      </form>
    </AuthShell>
  );
}