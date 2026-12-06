"use client";

import * as React from "react";
import { User, Mail, Phone } from "lucide-react";
import type { AuthUser } from "@/features/auth/api/auth-api";
import { ProfileEditForm } from "./ProfileEditForm";
import { SuccessModal } from "../../../shared/components/ui/SuccessModal";
import { LogoutConfirmModal } from "../components/LogoutConfirmModal";

interface ProfileCardProps {
  user: AuthUser;
}

const FONT_FAMILY = '"NizarCoconKurdishRegular", sans-serif';

const EDIT_BUTTON_TEXT_STYLE: React.CSSProperties = {
  fontFamily: FONT_FAMILY,
  fontWeight: 700,
  fontStyle: "normal",
  fontSize: "14px",
  lineHeight: "100%",
  letterSpacing: "0%",
};

const LABEL_TEXT_STYLE: React.CSSProperties = {
  fontFamily: FONT_FAMILY,
  fontWeight: 300,
  fontStyle: "normal",
  fontSize: "14px",
  lineHeight: "100%",
  letterSpacing: "0%",
};

const VALUE_TEXT_STYLE: React.CSSProperties = {
  fontFamily: FONT_FAMILY,
  fontWeight: 700,
  fontStyle: "normal",
  fontSize: "16px",
  lineHeight: "100%",
  letterSpacing: "0%",
  color: "#1A1A1A",
};

const LOGOUT_BUTTON_TEXT_STYLE: React.CSSProperties = {
  fontFamily: FONT_FAMILY,
  fontWeight: 700,
  fontStyle: "normal",
  fontSize: "14px",
  lineHeight: "100%",
  letterSpacing: "0%",
};

export function ProfileCard({ user }: ProfileCardProps) {
  const [overrideUser, setOverrideUser] = React.useState<{
    id: AuthUser["id"];
    data: AuthUser;
  } | null>(null);
  const [isEditing, setIsEditing] = React.useState(false);
  const [showSuccessModal, setShowSuccessModal] = React.useState(false);
  const [showLogoutModal, setShowLogoutModal] = React.useState(false);

  // إغلاق مودل النجاح تلقائياً بعد 3 ثوانٍ
  React.useEffect(() => {
    if (!showSuccessModal) return;

    const timer = window.setTimeout(() => {
      setShowSuccessModal(false);
    }, 3000);

    return () => window.clearTimeout(timer);
  }, [showSuccessModal]);

  const currentUser =
    overrideUser && overrideUser.id === user.id ? overrideUser.data : user;

  const initial = (currentUser.name?.trim()?.[0] || "م").toUpperCase();

  const handleEditSuccess = (updated: AuthUser) => {
    setOverrideUser({ id: updated.id, data: updated });
    setIsEditing(false);
    setShowSuccessModal(true);
  };

  return (
    <>
      <section
        aria-label="الملف الشخصي"
        style={{
          boxShadow: "0px 4px 30px 0px #60133B1F",
          fontFamily: FONT_FAMILY,
        }}
        className="flex w-full max-w-[600px] flex-col gap-[24px] rounded-[28px] border border-gray-light-2/70 bg-[#FDFBFA] px-[24px] pt-[36px] pb-[28px] text-right sm:px-[32px]"
      >
        {/* زر تعديل المعلومات على اليسار في وضع العرض فقط */}
        {!isEditing && (
          <div className="flex w-full justify-end">
            <button
              type="button"
              onClick={() => {
                setShowSuccessModal(false);
                setIsEditing(true);
              }}
              className="inline-flex h-[42px] min-w-[126px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-berry bg-transparent px-4 text-berry transition-colors hover:bg-berry/5"
            >
              <span
                style={EDIT_BUTTON_TEXT_STYLE}
                className="inline-flex items-center justify-center whitespace-nowrap"
              >
                تعديل المعلومات
              </span>
            </button>
          </div>
        )}

        {/* الرأس والأفاتار */}
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-berry/15 text-2xl font-bold text-berry">
            {initial}
          </div>
          <h1
            style={{
              fontFamily: FONT_FAMILY,
              fontWeight: 700,
            }}
            className="text-xl text-gray-dark-2"
          >
            {currentUser.name}
          </h1>
        </div>

        {isEditing ? (
          <ProfileEditForm
            user={currentUser}
            onCancel={() => setIsEditing(false)}
            onSuccess={handleEditSuccess}
          />
        ) : (
          <>
            {/* قائمة المعلومات */}
            <div className="mx-auto w-full max-w-[552px]">
              {/* الصف الأول: الاسم */}
              <div className="flex min-h-[82px] w-full items-center justify-start gap-[14px] border-b border-[#E6E2DF] px-[4px] pt-[12px] pb-[22px]">
                <span className="inline-flex h-[24px] w-[24px] shrink-0 items-center justify-center">
                  <User
                    className="h-5 w-5 text-gray-dark-1"
                    strokeWidth={1.75}
                  />
                </span>
                <div className="flex flex-col items-start gap-[10px]">
                  <span
                    style={LABEL_TEXT_STYLE}
                    className="inline-flex items-center text-gray"
                  >
                    الاسم
                  </span>
                  <span
                    style={VALUE_TEXT_STYLE}
                    className="inline-flex min-h-[21px] items-center"
                  >
                    {currentUser.name || "—"}
                  </span>
                </div>
              </div>

              {/* الصف الثاني: البريد الإلكتروني */}
              <div className="flex min-h-[90px] w-full items-center justify-start gap-[14px] border-b border-[#E6E2DF] px-[4px] py-[22px]">
                <span className="inline-flex h-[24px] w-[24px] shrink-0 items-center justify-center">
                  <Mail
                    className="h-5 w-5 text-gray-dark-1"
                    strokeWidth={1.75}
                  />
                </span>
                <div className="flex flex-col items-start gap-[10px]">
                  <span style={LABEL_TEXT_STYLE} className="text-gray">
                    البريد الإلكتروني
                  </span>
                  <span
                    dir="ltr"
                    style={VALUE_TEXT_STYLE}
                    className="inline-flex min-h-[21px] items-center"
                  >
                    {currentUser.email || "—"}
                  </span>
                </div>
              </div>

              {/* الصف الثالث: رقم الهاتف */}
              <div className="flex min-h-[90px] w-full items-center justify-start gap-[14px] border-b border-[#E6E2DF] px-[4px] py-[22px]">
                <span className="inline-flex h-[24px] w-[24px] shrink-0 items-center justify-center">
                  <Phone
                    className="h-5 w-5 text-gray-dark-1"
                    strokeWidth={1.75}
                  />
                </span>
                <div className="flex flex-col items-start gap-[10px]">
                  <span style={LABEL_TEXT_STYLE} className="text-gray">
                    رقم الهاتف
                  </span>
                  <span
                    dir="ltr"
                    style={VALUE_TEXT_STYLE}
                    className="inline-flex min-h-[21px] items-center"
                  >
                    {currentUser.phone || "—"}
                  </span>
                </div>
              </div>
            </div>

            {/* زر تسجيل الخروج */}
            <div className="mx-auto w-full max-w-[552px] pt-1">
              <button
                type="button"
                onClick={() => setShowLogoutModal(true)}
                style={{
                  ...LOGOUT_BUTTON_TEXT_STYLE,
                  borderColor: "#E56B6F",
                  color: "#D9383A",
                }}
                className="inline-flex h-[48px] w-full cursor-pointer items-center justify-center gap-[10px] rounded-full border bg-transparent px-6 py-[10px] transition-colors hover:bg-[#D9383A]/5"
              >
                <span>تسجيل الخروج</span>
              </button>
            </div>
          </>
        )}
      </section>

      <SuccessModal
        open={showSuccessModal}
        title="تم التحديث بنجاح"
        description="تم تحديث بيانات ملفك الشخصي وحفظها بنجاح."
        onClose={() => setShowSuccessModal(false)}
      />

      <LogoutConfirmModal
        open={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
      />
    </>
  );
}