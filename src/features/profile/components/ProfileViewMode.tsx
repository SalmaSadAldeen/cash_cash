"use client";

import * as React from "react";
import { User, Mail, Phone, Lock } from "lucide-react";
import type { AuthUser } from "@/features/auth/api/auth-api";

interface ProfileViewModeProps {
  user: AuthUser;
  onLogoutClick: () => void;
}

function formatDisplayPhone(phone: string): string {
  const digits = phone.replace(/^\+963/, "").replace(/\D/g, "");
  return digits ? `0${digits}` : phone;
}

export function ProfileViewMode({ user, onLogoutClick }: ProfileViewModeProps) {
  const [showPasswordNote, setShowPasswordNote] = React.useState(false);

  return (
    <div className="mt-8">
      <div className="divide-y divide-gray-light-2/70">
        <div className="flex items-center gap-3.5 py-4">
          <User className="h-5 w-5 shrink-0 text-gray" strokeWidth={1.6} />
          <div className="flex flex-col text-right">
            <span className="text-xs text-gray">الاسم</span>
            <span className="mt-0.5 text-sm font-bold text-gray-dark-2">
              {user.name}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3.5 py-4">
          <Mail className="h-5 w-5 shrink-0 text-gray" strokeWidth={1.6} />
          <div className="flex flex-col text-right">
            <span className="text-xs text-gray">البريد الإلكتروني</span>
            <span dir="ltr" className="mt-0.5 text-right text-sm font-bold text-gray-dark-2">
              {user.email}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3.5 py-4">
          <Phone className="h-5 w-5 shrink-0 text-gray" strokeWidth={1.6} />
          <div className="flex flex-col text-right">
            <span className="text-xs text-gray">رقم الهاتف</span>
            <span dir="ltr" className="mt-0.5 text-right text-sm font-bold text-gray-dark-2">
              {formatDisplayPhone(user.phone)}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 py-4">
          <div className="flex items-center gap-3.5">
            <Lock className="h-5 w-5 shrink-0 text-gray" strokeWidth={1.6} />
            <span className="text-sm text-gray">كلمة المرور</span>
          </div>
          <button
            type="button"
            onClick={() => setShowPasswordNote((prev) => !prev)}
            className="cursor-pointer text-xs font-bold text-berry hover:underline"
          >
            تغيير كلمة المرور
          </button>
        </div>
      </div>

      {showPasswordNote && (
        <p className="mt-2 rounded-2xl bg-berry/5 px-4 py-2.5 text-center text-xs text-berry">
          ميزة تغيير كلمة المرور ستتوفر قريباً.
        </p>
      )}

      <div className="mt-8">
        <button
          type="button"
          onClick={onLogoutClick}
          className="h-12 w-full cursor-pointer rounded-full border border-danger bg-transparent text-sm font-medium text-danger transition-colors hover:bg-danger hover:text-white"
        >
          تسجيل الخروج
        </button>
      </div>
    </div>
  );
}