"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { logoutApi } from "@/features/auth/api/auth-api";
import { useAuthStore } from "@/features/auth/store/use-auth-store";

interface LogoutConfirmModalProps {
  open: boolean;
  onClose: () => void;
}

const FONT_FAMILY = '"NizarCoconKurdishRegular", sans-serif';

export function LogoutConfirmModal({ open, onClose }: LogoutConfirmModalProps) {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);

  // Escape للإغلاق + منع سكرول الصفحة خلف النافذة
  React.useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isLoggingOut) onClose();
    };
    const prevOverflow = document.body.style.overflow;

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, isLoggingOut, onClose]);

  if (!open) return null;

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true);
    const { refreshToken, accessToken, clearSession } = useAuthStore.getState();

    try {
      await logoutApi(refreshToken ?? undefined, accessToken ?? undefined);
    } catch {
      // حتى لو انتهت صلاحية التوكن بالسيرفر، ننظف الجلسة محلياً
    } finally {
      clearSession();
      setIsLoggingOut(false);
      onClose();
      router.replace("/login?next=/products");
    }
  };

  return (
    <div
      dir="rtl"
      role="presentation"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !isLoggingOut) onClose();
      }}
    >
      {/* حاوية الفريم بالمقاس المحدد: 1440x728, padding: 10px, gap: 10px */}
      <div
        className="flex min-h-[728px] w-full max-w-[1440px] flex-col items-center justify-center gap-[10px] p-[10px]"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget && !isLoggingOut) onClose();
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-modal-title"
          style={{ fontFamily: FONT_FAMILY }}
          className="w-full max-w-[420px] rounded-[24px] bg-[#F6EBE5] px-8 pt-9 pb-8 text-center shadow-xl"
        >
          <h2
            id="logout-modal-title"
            style={{ fontFamily: FONT_FAMILY, fontWeight: 700 }}
            className="text-[20px] leading-[1.3] text-[#1A1A1A]"
          >
            متأكد من تسجيل الخروج؟
          </h2>

          {/* إلغاء على اليمين، نعم متأكد باللون الأحمر #C62828 على اليسار */}
          <div className="mt-8 flex items-center justify-center gap-3">
            <button
              type="button"
              disabled={isLoggingOut}
              onClick={onClose}
              style={{ fontFamily: FONT_FAMILY, fontWeight: 700 }}
              className="h-11 flex-1 cursor-pointer rounded-full border-[0.8px] border-[#3B2A30] bg-transparent text-sm text-[#1A1A1A] transition-colors hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              إلغاء
            </button>

            <button
              type="button"
              disabled={isLoggingOut}
              onClick={handleConfirmLogout}
              style={{
                fontFamily: FONT_FAMILY,
                fontWeight: 700,
                backgroundColor: "#C62828",
                color: "#FFFFFF",
              }}
              className="h-11 flex-1 cursor-pointer rounded-full border-0 text-sm transition-colors hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>{isLoggingOut ? "جاري الخروج..." : "نعم، متأكد"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
