"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AuthShell } from "../auth-shell";
import { PasswordInput } from "../input/password-input";
import { AppButton } from "@/shared/components/ui/app-button";
import { SuccessModal } from "../success-modal";

const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "يجب أن تتكون كلمة المرور من 8 أحرف على الأقل."),
    confirmPassword: z.string().min(1, "يرجى تأكيد كلمة المرور الجديدة."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "كلمة المرور غير متطابقة.",
    path: ["confirmPassword"],
  });

type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

export function ResetPasswordForm() {
  const router = useRouter();

  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isSuccessOpen, setIsSuccessOpen] = React.useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  const passwordVal = watch("password");
  const confirmPasswordVal = watch("confirmPassword");
  const isReady =
    passwordVal.length >= 8 &&
    confirmPasswordVal.length > 0 &&
    passwordVal === confirmPasswordVal;

  React.useEffect(() => {
    if (!isSuccessOpen) return;

    const timer = window.setTimeout(() => {
      router.push("/login");
    }, 2500);

    return () => window.clearTimeout(timer);
  }, [isSuccessOpen, router]);

  const onSubmit = async (_values: ResetPasswordFormValues) => {
    setIsSubmitting(true);
    try {
      setIsSuccessOpen(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <AuthShell
        title="تعيين كلمة مرور جديدة"
        subtitle="أدخل كلمة المرور الجديدة لإتمام عملية الاستعادة."
        icon={
          <img
            src="/icons/Icons.svg"
            alt=""
            className="h-5 w-5 object-contain"
          />
        }
      >
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-4 font-sans"
        >
          <PasswordInput
            label="كلمة المرور الجديدة"
            placeholder="كلمة المرور الجديدة"
            error={errors.password?.message}
            {...register("password")}
          />

          <PasswordInput
            label="تأكيد كلمة المرور الجديدة"
            placeholder="تأكيد كلمة المرور الجديدة"
            error={errors.confirmPassword?.message}
            {...register("confirmPassword")}
          />

          <div className="pt-2">
            <AppButton
              type="submit"
              disabled={!isReady}
              isLoading={isSubmitting}
              loadingText="جاري الحفظ..."
            >
              حفظ
            </AppButton>
          </div>
        </form>
      </AuthShell>

      <SuccessModal
        open={isSuccessOpen}
      title="تم تغيير كلمة المرور بنجاح!"
  description="سيتم تحويلك تلقائياً لصفحة الدخول خلال لحظات..."
  icon={
    <img
      src="/icons/Vector.svg"
      alt=""
      className="h-11 w-11 object-contain"    />
        }
      />
    </>
  );
}