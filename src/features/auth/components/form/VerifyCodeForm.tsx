"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, Controller, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  verifyCodeSchema,
  type VerifyCodeFormValues,
} from "../../schemas/auth-schema";
import { resendVerificationApi, verifyEmailApi } from "../../api/auth-api";
import { normalizeApiError } from "@/shared/lib/api-error";
import { AuthShell } from "../AuthShell";
import { OtpInput } from "../input/OtpInput";
import { AppButton } from "@/shared/components/ui/app-button";
import { SuccessModal } from "../../../../shared/components/ui/SuccessModal";

const OTP_LENGTH = 6;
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
  const [isResending, setIsResending] = React.useState(false);
  const [isSignupSuccessOpen, setIsSignupSuccessOpen] = React.useState(false);

  const {
    control,
    handleSubmit,
    setError,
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

  const codeValue = useWatch({ control, name: "code" }) ?? "";
  const isComplete = codeValue.length === OTP_LENGTH;

  const handleResend = async () => {
    if (secondsLeft > 0 || isResending) return;
    if (!email) {
      setError("code", { message: "البريد الإلكتروني غير متوفر لإعادة إرسال الرمز." });
      return;
    }

    setIsResending(true);
    try {
      await resendVerificationApi(email);
      setSecondsLeft(INITIAL_SECONDS);
      toast.success("تم إرسال رمز تحقق جديد إلى بريدك الإلكتروني.");
    } catch (cause) {
      const error = normalizeApiError(cause);
      setSecondsLeft(error.retryAfterSeconds ?? INITIAL_SECONDS);
      setError("code", { message: error.userMessage });
    } finally {
      setIsResending(false);
    }
  };

  const onSubmit = async (values: VerifyCodeFormValues) => {
    if (values.code.length !== OTP_LENGTH) {
      setError("code", {
        message: `يرجى إدخال رمز التحقق المكوّن من ${OTP_LENGTH} أرقام.`,
      });
      return;
    }

    if (!email) {
      setError("code", { message: "البريد الإلكتروني غير متوفر للتحقق." });
      return;
    }

    setIsSubmitting(true);
    try {
      if (isSignupFlow) {
        await verifyEmailApi(email, values.code);
        toast.success("تم التحقق من بريدك الإلكتروني بنجاح.");
        setIsSignupSuccessOpen(true);
        return;
      }

      const query = `?email=${encodeURIComponent(email)}&code=${encodeURIComponent(values.code)}`;
      router.push(`/reset-password${query}`);
    } catch (cause) {
      const error = normalizeApiError(cause);
      setError("code", { message: error.userMessage });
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
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-berry-light-2 bg-berry-light-2/10 p-[10px] text-berry">
            <Image
              src="/icons/Icons (1).svg"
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
                disabled={isSubmitting || isResending}
              />
            )}
          />

          <div className="space-y-3">
            <AppButton
              type="submit"
              disabled={!isComplete || isSubmitting || isResending}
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
                    disabled={isResending}
                    className="font-bold text-berry hover:underline disabled:opacity-60"
                  >
                    {isResending ? "جاري الإرسال..." : "إعادة إرسال الرمز"}
                  </button>
                </p>
              )}
            </div>
          </div>
        </form>
      </AuthShell>

      <SuccessModal
        open={isSignupSuccessOpen}
        title="أُنشئ حسابك بنجاح!"
        description="سيتم تحويلك تلقائياً لصفحة الدخول خلال لحظات..."
      />
    </>
  );
}