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

const FONT_FAMILY = '"NizarCoconKurdishRegular", sans-serif';

const LABEL_TEXT_STYLE: React.CSSProperties = {
  fontFamily: FONT_FAMILY,
  fontWeight: 400,
  fontStyle: "normal",
  fontSize: "13px",
  lineHeight: "120%",
  letterSpacing: "0%",
};

const CONTROL_TEXT_STYLE: React.CSSProperties = {
  fontFamily: FONT_FAMILY,
  fontWeight: 700,
  fontStyle: "normal",
  fontSize: "14px",
  lineHeight: "100%",
  letterSpacing: "0%",
};

const FIELD_INPUT_STYLE: React.CSSProperties = {
  fontFamily: FONT_FAMILY,
  fontWeight: 500,
  fontStyle: "normal",
  fontSize: "15px",
  lineHeight: "120%",
  letterSpacing: "0%",
  color: "#3A3A3A",
};

const PILL_FIELD_CLASS =
  "flex h-[48px] w-full items-center rounded-full border border-[#E2E2E2] bg-white px-4 transition-colors focus-within:border-[#5F123A] disabled:cursor-not-allowed disabled:opacity-60";

function SyriaFlagIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 16"
      className="h-[15px] w-[22px] shrink-0 overflow-hidden rounded-[2px] shadow-[0_0_0_0.5px_rgba(0,0,0,0.12)]"
    >
      <rect x="0" y="0" width="24" height="5.33" fill="#007A3D" />
      <rect x="0" y="5.33" width="24" height="5.34" fill="#FFFFFF" />
      <rect x="0" y="10.67" width="24" height="5.33" fill="#000000" />
      <polygon
        points="6,6.3 6.55,7.9 8.2,7.9 6.86,8.88 7.38,10.5 6,9.52 4.62,10.5 5.14,8.88 3.8,7.9 5.45,7.9"
        fill="#CE1126"
      />
      <polygon
        points="12,6.3 12.55,7.9 14.2,7.9 12.86,8.88 13.38,10.5 12,9.52 10.62,10.5 11.14,8.88 9.8,7.9 11.45,7.9"
        fill="#CE1126"
      />
      <polygon
        points="18,6.3 18.55,7.9 20.2,7.9 18.86,8.88 19.38,10.5 18,9.52 16.62,10.5 17.14,8.88 15.8,7.9 17.45,7.9"
        fill="#CE1126"
      />
    </svg>
  );
}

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
      <div className="w-full">
        {/* الصف الأول: الاسم + تكست فيلد كبسولة */}
        <div className="flex w-full items-start gap-[14px] border-b border-[#E6E2DF] px-[4px] pt-[10px] pb-[22px]">
          <span className="mt-0.5 inline-flex h-[24px] w-[24px] shrink-0 items-center justify-center">
            <User className="h-5 w-5 text-gray-dark-1" strokeWidth={1.75} />
          </span>
          <div className="flex w-full flex-1 flex-col items-start gap-[10px]">
            <label
              htmlFor="profile-edit-name"
              style={LABEL_TEXT_STYLE}
              className="text-gray"
            >
              الاسم
            </label>
            <div className={PILL_FIELD_CLASS}>
              <input
                id="profile-edit-name"
                type="text"
                placeholder="الاسم"
                disabled={isPending}
                style={FIELD_INPUT_STYLE}
                className="h-full w-full border-0 bg-transparent text-right caret-[#5F123A] outline-none placeholder:text-[#9E9E9E] focus:ring-0"
                {...register("name")}
              />
            </div>
            {errors.name?.message && (
              <span style={CONTROL_TEXT_STYLE} className="text-xs text-[#C62828]">
                {errors.name.message}
              </span>
            )}
          </div>
        </div>

        {/* الصف الثاني: البريد الإلكتروني + تكست فيلد كبسولة */}
        <div className="flex w-full items-start gap-[14px] border-b border-[#E6E2DF] px-[4px] py-[22px]">
          <span className="mt-0.5 inline-flex h-[24px] w-[24px] shrink-0 items-center justify-center">
            <Mail className="h-5 w-5 text-gray-dark-1" strokeWidth={1.75} />
          </span>
          <div className="flex w-full flex-1 flex-col items-start gap-[10px]">
            <label
              htmlFor="profile-edit-email"
              style={LABEL_TEXT_STYLE}
              className="text-gray"
            >
              البريد الإلكتروني
            </label>
            <div className={PILL_FIELD_CLASS}>
              <input
                id="profile-edit-email"
                type="email"
                dir="ltr"
                placeholder="Example@gmail.com"
                disabled={isPending}
                style={FIELD_INPUT_STYLE}
                className="h-full w-full border-0 bg-transparent text-left caret-[#5F123A] outline-none placeholder:text-[#9E9E9E] focus:ring-0"
                {...register("email")}
              />
            </div>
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
        </div>

        {/* الصف الثالث: رقم الهاتف + تكست فيلد كبسولة مع العلم و +963 */}
        <div className="flex w-full items-start gap-[14px] border-b border-[#E6E2DF] px-[4px] py-[22px]">
          <span className="mt-0.5 inline-flex h-[24px] w-[24px] shrink-0 items-center justify-center">
            <Phone className="h-5 w-5 text-gray-dark-1" strokeWidth={1.75} />
          </span>
          <div className="flex w-full flex-1 flex-col items-start gap-[10px]">
            <label
              htmlFor="profile-edit-phone"
              style={LABEL_TEXT_STYLE}
              className="text-gray"
            >
              رقم الهاتف
            </label>
            <div dir="ltr" className={PILL_FIELD_CLASS}>
              <span
                style={FIELD_INPUT_STYLE}
                className="inline-flex shrink-0 items-center gap-2 border-r border-[#E2E2E2] pr-3 text-[#3A3A3A]"
              >
                <SyriaFlagIcon />
                <span>+963</span>
              </span>
              <input
                id="profile-edit-phone"
                type="tel"
                dir="ltr"
                placeholder="993 415 844"
                disabled={isPending}
                style={FIELD_INPUT_STYLE}
                className="h-full w-full border-0 bg-transparent pl-3 text-left caret-[#5F123A] outline-none placeholder:text-[#9E9E9E] focus:ring-0"
                {...register("phone")}
              />
            </div>
            {errors.phone?.message && (
              <span style={CONTROL_TEXT_STYLE} className="text-xs text-[#C62828]">
                {errors.phone.message}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* صف الأزرار: إلغاء ثم حفظ */}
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
          className="inline-flex h-[46px] w-1/2 cursor-pointer items-center justify-center gap-[8px] rounded-full border bg-transparent px-4 transition-colors hover:bg-[#5F123A]/5 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span>إلغاء</span>
        </button>

        <button
          type="submit"
          disabled={!hasActualChanges || isPending}
          style={{
            ...CONTROL_TEXT_STYLE,
            backgroundColor:
              !hasActualChanges || isPending ? "#8E8E8E" : "#5F123A",
          }}
          className="inline-flex h-[46px] w-1/2 cursor-pointer items-center justify-center gap-[10px] rounded-full px-4 text-[#FFFFFF] transition-colors disabled:cursor-not-allowed"
        >
          <span>{isPending ? "جاري الحفظ..." : "حفظ"}</span>
        </button>
      </div>
    </form>
  );
}