"use client";

import * as React from "react";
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
  const formRef = React.useRef<HTMLFormElement | null>(null);
  const didLoginSuccessRef = React.useRef(false);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: { email: "", password: "" },
  });

  const { mutate: submitLogin, isPending } = useLogin({
    onSuccess: () => {
      didLoginSuccessRef.current = true;
      reset({ email: "", password: "" });
    },
  });

  const watchedValues = useWatch({ control });
  const emailVal = watchedValues.email ?? "";
  const passwordVal = watchedValues.password ?? "";

  const isFilled = Boolean(emailVal.trim() && passwordVal.length > 0);

  const syncFromForm = React.useCallback(
    (form: HTMLFormElement | null) => {
      if (!form || didLoginSuccessRef.current) return;
      const emailEl = form.elements.namedItem("email") as HTMLInputElement | null;
      const passwordEl = form.elements.namedItem(
        "password"
      ) as HTMLInputElement | null;

      if (emailEl && emailEl.value !== emailVal) {
        setValue("email", emailEl.value, {
          shouldValidate: false,
          shouldDirty: true,
        });
      }
      if (passwordEl && passwordEl.value !== passwordVal) {
        setValue("password", passwordEl.value, {
          shouldValidate: false,
          shouldDirty: true,
        });
      }
    },
    [emailVal, passwordVal, setValue]
  );

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      syncFromForm(formRef.current);
    }, 100);
    return () => window.clearTimeout(timer);
  }, [syncFromForm]);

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
        ref={formRef}
        onSubmit={handleSubmit(onSubmit)}
        onInput={(e) => syncFromForm(e.currentTarget)}
        noValidate
        className="flex w-full max-w-100 flex-col gap-8 font-sans"
      >
        <div className="flex flex-col gap-4">
          <FormInput
            label="البريد الإلكتروني"
            type="email"
            autoComplete="email"
            placeholder="البريد الإلكتروني"
            tinted={Boolean(emailVal && !errors.email)}
            error={errors.email?.message}
            {...register("email")}
          />

          <div className="space-y-2">
            <PasswordInput
              label="كلمة المرور"
              autoComplete="current-password"
              placeholder="كلمة المرور"
              error={errors.password?.message}
              {...register("password")}
            />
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