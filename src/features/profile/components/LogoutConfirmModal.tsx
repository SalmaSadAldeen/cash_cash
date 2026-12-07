"use client";

import * as React from "react";
import { useLogout } from "../../auth/hooks/use-logout";

interface LogoutConfirmModalProps {
  open: boolean;
  onClose: () => void;
}

const FONT_FAMILY = '"NizarCoconKurdishRegular", sans-serif';

export function LogoutConfirmModal({ open, onClose }: LogoutConfirmModalProps) {
  const { mutate: logout, isPending: isLoggingOut } = useLogout({
    redirectTo: "/login?next=/products",
    onSuccess: () => {
      onClose();
    },
  });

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
    try {
      await logout();
    } catch {
      onClose();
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
      <div
        className="flex min-h-182 w-full max-w-360 flex-col items-center justify-center gap-2.5 p-2.5"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget && !isLoggingOut) onClose();
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-modal-title"
          style={{ fontFamily: FONT_FAMILY }}
          className="w-full max-w-105 rounded-3xl bg-checkout-bg px-8 pt-9 pb-8 text-center shadow-xl"
        >
          <h2
            id="logout-modal-title"
            style={{ fontFamily: FONT_FAMILY, fontWeight: 700 }}
            className="text-[20px] leading-[1.3] text-[#1A1A1A]"
          >
            متأكد من تسجيل الخروج؟
          </h2>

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