"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AuthShell } from "../AuthShell";
import { PasswordInput } from "../input/PasswordInput";
import { AppButton } from "@/shared/components/ui/app-button";
import { SuccessModal } from "../../../../shared/components/ui/SuccessModal";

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
    control,
    handleSubmit,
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

  const watchedValues = useWatch({ control });
  const passwordVal = watchedValues.password ?? "";
  const confirmPasswordVal = watchedValues.confirmPassword ?? "";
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
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-berry-light-2 bg-berry-light-2/10 p-[10px] text-berry">
            <Image
              src="/icons/Icons.svg"
              alt=""
              width={20}
              height={20}
              unoptimized
              style={{ width: "auto", height: "auto" }}
              className="h-5 w-5 object-contain"
            />
          </span>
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
        title="تغيّرت كلمة المرور بنجاح!"
        description="سيتم تحويلك تلقائياً لصفحة الدخول خلال لحظات..."
      />
    </>
  );
}