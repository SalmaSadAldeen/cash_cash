"use client";

import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { User, Mail, Phone } from "lucide-react";
import { profileSchema, type ProfileFormValues } from "../schemas/profile-schema";
import { useProfile } from "../hooks/use-profile";
import type { UpdateProfilePayload } from "../api/profile-api";
import type { AuthUser } from "@/features/auth/api/auth-api";
import { PasswordInput } from "@/features/auth/components/input/PasswordInput";
import type { ApiError } from "@/shared/lib/api-error";

interface ProfileEditFormProps {
  user: AuthUser;
  onCancel: () => void;
  onSuccess: (updatedUser: AuthUser) => void;
}

const LABEL_TEXT_STYLE: React.CSSProperties = {
  fontFamily: '"NizarCoconKurdishRegular", sans-serif',
  fontWeight: 300,
  fontStyle: "normal",
  fontSize: "14px",
  lineHeight: "100%",
  letterSpacing: "0%",
};

const CONTROL_TEXT_STYLE: React.CSSProperties = {
  fontFamily: '"NizarCoconKurdishRegular", sans-serif',
  fontWeight: 700,
  fontStyle: "normal",
  fontSize: "14px",
  lineHeight: "100%",
  letterSpacing: "0%",
};

const INPUT_VALUE_STYLE: React.CSSProperties = {
  fontFamily: '"NizarCoconKurdishRegular", sans-serif',
  fontWeight: 700,
  fontStyle: "normal",
  fontSize: "16px",
  lineHeight: "100%",
  letterSpacing: "0%",
  color: "#1A1A1A",
  backgroundColor: "transparent",
};

const SEAMLESS_INPUT_CLASS =
  "h-[21px] w-full border-0 bg-transparent p-0 text-right caret-[#5F123A] outline-none placeholder:text-gray focus:ring-0 disabled:cursor-not-allowed disabled:opacity-60";

export function ProfileEditForm({
  user,
  onCancel,
  onSuccess,
}: ProfileEditFormProps) {
  const { updateProfile, isUpdating: isPending } = useProfile({
    fetchProfile: false,
  });

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: {
      name: user.name ?? "",
      email: user.email ?? "",
      phone: user.phone ?? "",
      currentPassword: "",
    },
  });

  const watched = useWatch({ control });
  const isNameChanged = (watched.name ?? "").trim() !== (user.name ?? "").trim();
  const isEmailChanged =
    (watched.email ?? "").trim().toLowerCase() !==
    (user.email ?? "").trim().toLowerCase();
  const isPhoneChanged =
    (watched.phone ?? "").trim() !== (user.phone ?? "").trim();
  const hasActualChanges = isNameChanged || isEmailChanged || isPhoneChanged;

  const onSubmit = async (values: ProfileFormValues) => {
    if (!hasActualChanges) return;

    const payload: UpdateProfilePayload = {};
    if (isNameChanged) payload.name = values.name.trim();
    if (isPhoneChanged) payload.phone = values.phone.trim();
    if (isEmailChanged) {
      if (!values.currentPassword?.trim()) {
        setError("currentPassword", {
          message: "يرجى إدخال كلمة المرور الحالية لتأكيد تغيير البريد الإلكتروني",
        });
        return;
      }
      payload.email = values.email.trim().toLowerCase();
      payload.currentPassword = values.currentPassword;
    }

    try {
      const updated = await updateProfile(payload, {
        onError: (err: ApiError) => {
          const fieldErrors = err.getFieldErrors();
          if (fieldErrors.name) setError("name", { message: fieldErrors.name });
          if (fieldErrors.email) setError("email", { message: fieldErrors.email });
          if (fieldErrors.phone) setError("phone", { message: fieldErrors.phone });
          if (fieldErrors.currentPassword) {
            setError("currentPassword", { message: fieldErrors.currentPassword });
          }
          if (err.code === "EMAIL_ALREADY_EXISTS" && !fieldErrors.email) {
            setError("email", { message: err.userMessage });
          } else if (Object.keys(fieldErrors).length === 0) {
            setError("name", { message: err.userMessage });
          }
        },
      });
      onSuccess(updated);
    } catch {
      // handled via onError
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="mx-auto flex w-full max-w-[552px] flex-col gap-[24px]"
    >
      {/* نفس بنية وأبعاد قائمة العرض في ProfileCard بالضبط */}
      <div className="w-full">
        {/* الصف الأول: الاسم */}
        <label className="flex min-h-[80.8px] w-full cursor-text items-center justify-start gap-[14px] border-b-[0.8px] border-[#D8D8D8] px-[4px] pt-[12px] pb-[24px] transition-colors focus-within:border-[#5F123A]">
          <span className="inline-flex h-[24px] w-[24px] shrink-0 items-center justify-center pt-[2px]">
            <User className="h-5 w-5 text-gray-dark-1" strokeWidth={1.75} />
          </span>
          <div className="flex w-full flex-1 flex-col items-start gap-[12px]">
            <span
              style={LABEL_TEXT_STYLE}
              className="inline-flex min-h-[19px] min-w-[31px] items-center text-gray"
            >
              الاسم
            </span>
            <input
              type="text"
              placeholder="الاسم"
              disabled={isPending}
              style={INPUT_VALUE_STYLE}
              className={SEAMLESS_INPUT_CLASS}
              {...register("name")}
            />
            {errors.name?.message && (
              <span style={CONTROL_TEXT_STYLE} className="text-xs text-[#C62828]">
                {errors.name.message}
              </span>
            )}
          </div>
        </label>

        {/* الصف الثاني: البريد الإلكتروني */}
        <label className="flex min-h-[92.8px] w-full cursor-text items-center justify-start gap-[14px] border-b-[0.8px] border-[#D8D8D8] px-[4px] py-[24px] transition-colors focus-within:border-[#5F123A]">
          <span className="inline-flex h-[24px] w-[24px] shrink-0 items-center justify-center pt-[2px]">
            <Mail className="h-5 w-5 text-gray-dark-1" strokeWidth={1.75} />
          </span>
          <div className="flex w-full flex-1 flex-col items-start gap-[12px]">
            <span style={LABEL_TEXT_STYLE} className="text-gray">
              البريد الإلكتروني
            </span>
            <input
              type="email"
              dir="ltr"
              placeholder="البريد الإلكتروني"
              disabled={isPending}
              style={INPUT_VALUE_STYLE}
              className={SEAMLESS_INPUT_CLASS}
              {...register("email")}
            />
            {errors.email?.message && (
              <span style={CONTROL_TEXT_STYLE} className="text-xs text-[#C62828]">
                {errors.email.message}
              </span>
            )}
            {isEmailChanged && (
              <div className="w-full pt-1">
                <PasswordInput
                  label="كلمة المرور الحالية (لتأكيد تغيير البريد)"
                  placeholder="أدخل كلمة المرور الحالية"
                  tinted={Boolean(watched.currentPassword && !errors.currentPassword)}
                  error={errors.currentPassword?.message}
                  disabled={isPending}
                  {...register("currentPassword")}
                />
              </div>
            )}
          </div>
        </label>

        {/* الصف الثالث: رقم الهاتف */}
        <label className="flex min-h-[92.8px] w-full cursor-text items-center justify-start gap-[14px] border-b-[0.8px] border-[#D8D8D8] px-[4px] py-[24px] transition-colors focus-within:border-[#5F123A]">
          <span className="inline-flex h-[24px] w-[24px] shrink-0 items-center justify-center pt-[2px]">
            <Phone className="h-5 w-5 text-gray-dark-1" strokeWidth={1.75} />
          </span>
          <div className="flex w-full flex-1 flex-col items-start gap-[12px]">
            <span style={LABEL_TEXT_STYLE} className="text-gray">
              رقم الهاتف
            </span>
            <input
              type="tel"
              dir="ltr"
              placeholder="رقم الهاتف"
              disabled={isPending}
              style={INPUT_VALUE_STYLE}
              className={SEAMLESS_INPUT_CLASS}
              {...register("phone")}
            />
            {errors.phone?.message && (
              <span style={CONTROL_TEXT_STYLE} className="text-xs text-[#C62828]">
                {errors.phone.message}
              </span>
            )}
          </div>
        </label>
      </div>

      {/* صف الأزرار (552x45, gap 12px): إلغاء (267x45) ثم حفظ (273x45) */}
      <div className="flex w-full max-w-[552px] items-center justify-between gap-[12px] pt-1">
        <button
          type="button"
          disabled={isPending}
          onClick={onCancel}
          style={{
            ...CONTROL_TEXT_STYLE,
            borderColor: "#5F123A",
            color: "#5F123A",
          }}
          className="inline-flex h-[45px] w-full max-w-[267px] shrink-0 cursor-pointer items-center justify-center gap-[8px] rounded-[24px] border-[1px] bg-transparent p-[8px] transition-colors hover:bg-[#5F123A]/5 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span>إلغاء</span>
        </button>

        <button
          type="submit"
          disabled={!hasActualChanges || isPending}
          style={{
            ...CONTROL_TEXT_STYLE,
            backgroundColor: !hasActualChanges || isPending ? "#8E8E8E" : "#5F123A",
          }}
          className="inline-flex h-[45px] w-full max-w-[273px] shrink-0 cursor-pointer items-center justify-center gap-[10px] rounded-[24px] p-[12px] text-[#FFFFFF] transition-colors disabled:cursor-not-allowed"
        >
          <span>{isPending ? "جاري الحفظ..." : "حفظ"}</span>
        </button>
      </div>
    </form>
  );
}