"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "../../schemas/auth-schema";
import { AuthShell } from "../AuthShell";
import { FormInput } from "../input/FormInput";
import { AppButton } from "@/shared/components/ui/app-button";

export function ForgotPasswordForm() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    mode: "onTouched",
    defaultValues: {
      email: "",
    },
  });

  const watchedEmail = useWatch({ control, name: "email" });
  const emailValue = watchedEmail ?? watch("email");
  const hasEmail = Boolean(emailValue.trim());

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setIsSubmitting(true);
    try {
      toast.success(`تم إرسال رمز التحقق إلى ${values.email}`);
      router.push(`/verify-code?email=${encodeURIComponent(values.email)}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="نسيت كلمة المرور؟"
      subtitle="أدخل بريدك الإلكتروني ليصلك رمز إعادة تعيين كلمة المرور."
      icon={<img src="/icons/Icons.svg" alt="" className="h-5 w-5 object-contain" />}
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-4 font-sans"
      >
        <FormInput
          label="البريد الإلكتروني"
          type="email"
          placeholder="البريد الإلكتروني"
          tinted={hasEmail && !errors.email}
          error={errors.email?.message}
          {...register("email")}
        />

        <div className="pt-2">
          <AppButton
            type="submit"
            disabled={!hasEmail}
            isLoading={isSubmitting}
            loadingText="جاري الإرسال..."
          >
            إرسال رمز التحقق
          </AppButton>
        </div>
      </form>
    </AuthShell>
  );
}