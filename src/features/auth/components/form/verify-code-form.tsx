"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  verifyCodeSchema,
  type VerifyCodeFormValues,
} from "../../schemas/auth-schema";
import { AuthShell } from "../auth-shell";
import { OtpInput } from "../../components/input/otp-input";
import { AppButton } from "@/shared/components/ui/app-button";
import { SuccessModal } from "../success-modal";

const OTP_LENGTH = 5;
const INITIAL_SECONDS = 60;

function formatTimer(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function VerifyCodeForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") ?? "";
  const flow = searchParams.get("flow") ?? "reset";
  const isSignupFlow = flow === "signup";

  const [secondsLeft, setSecondsLeft] = React.useState<number>(INITIAL_SECONDS);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isSignupSuccessOpen, setIsSignupSuccessOpen] = React.useState(false);

  const {
    control,
    handleSubmit,
    setError,
    watch,
    formState: { errors },
  } = useForm<VerifyCodeFormValues>({
    resolver: zodResolver(verifyCodeSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: {
      code: "",
    },
  });

  React.useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [secondsLeft]);

  React.useEffect(() => {
    if (!isSignupSuccessOpen) return;

    const redirectTimer = window.setTimeout(() => {
      router.push("/login");
    }, 2500);

    return () => window.clearTimeout(redirectTimer);
  }, [isSignupSuccessOpen, router]);

  const codeValue = watch("code");
  const isComplete = codeValue.length === OTP_LENGTH;

  const handleResend = () => {
    if (secondsLeft > 0) return;
    setSecondsLeft(INITIAL_SECONDS);
  };

  const onSubmit = async (values: VerifyCodeFormValues) => {
    if (values.code.length !== OTP_LENGTH) {
      setError("code", {
        message: `يرجى إدخال رمز التحقق المكوّن من ${OTP_LENGTH} أرقام.`,
      });
      return;
    }

    setIsSubmitting(true);
    try {
      // هنا نربط endpoint التحقق من الرمز عند جاهزية الباك
      if (values.code === "00000") {
        setError("code", { message: "رمز التحقق غير صحيح أو منتهي الصلاحية." });
        return;
      }

      if (isSignupFlow) {
        setIsSignupSuccessOpen(true);
        return;
      }

      const query = email
        ? `?email=${encodeURIComponent(email)}&code=${encodeURIComponent(values.code)}`
        : `?code=${encodeURIComponent(values.code)}`;
      router.push(`/reset-password${query}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <AuthShell
        title="التحقق من الرمز"
        subtitle="تحقق من بريدك الإلكتروني لإدخال رمز التحقق."
        icon={
          <img
            src="/icons/Icons (1).svg"
            alt=""
            className="h-5 w-5 object-contain"
          />
        }
      >
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-6 font-sans"
        >
          <Controller
            name="code"
            control={control}
            render={({ field }) => (
              <OtpInput
                length={OTP_LENGTH}
                value={field.value}
                onChange={field.onChange}
                error={errors.code?.message}
                disabled={isSubmitting}
              />
            )}
          />

          <div className="space-y-3">
            <AppButton
              type="submit"
              disabled={!isComplete || isSubmitting}
              isLoading={isSubmitting}
              loadingText="جاري التحقق..."
            >
              تحقق الآن
            </AppButton>

            <div className="text-center text-xs text-gray">
              {secondsLeft > 0 ? (
                <p>
                  إعادة إرسال الرمز خلال{" "}
                  <span className="font-bold text-berry">
                    {formatTimer(secondsLeft)}
                  </span>
                </p>
              ) : (
                <p>
                  لم يصلك الرمز؟{" "}
                  <button
                    type="button"
                    onClick={handleResend}
                    className="font-bold text-berry hover:underline"
                  >
                    إعادة إرسال الرمز
                  </button>
                </p>
              )}
            </div>
          </div>
        </form>
      </AuthShell>

      <SuccessModal
        open={isSignupSuccessOpen}
        title="تم إنشاء الحساب بنجاح!"
        description="سيتم تحويلك تلقائياً لصفحة الدخول خلال لحظات..."
        icon={
          <img
            src="/icons/Vector.svg"
            alt=""
            className="h-11 w-11 object-contain"
          />
        }
      />
    </>
  );
}