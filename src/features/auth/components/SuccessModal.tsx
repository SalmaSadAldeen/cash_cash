"use client";

import * as React from "react";

export interface SuccessModalProps {
  open: boolean;
  title: string;
  description: string;
  icon?: React.ReactNode;
}

export function SuccessModal({
  open,
  title,
  description,
  icon,
}: SuccessModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-dark-2/45 px-4 font-sans"
    >
      {/* الغلاف العنبري العلوي بنفس عرض البطاقة واستدارتها */}
      <div className="w-full max-w-[460px] overflow-hidden rounded-[28px] bg-amber pt-2 shadow-xl">
        {/* البطاقة البيضاء الداخلية */}
        <div className="rounded-[26px] bg-background px-8 pb-11 pt-10 text-center">
          {/* الهالة الخضراء الفاتحة الخارجية حول الدائرة الخضراء */}
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-success/15">
            {icon ?? (
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-success text-background">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </span>
            )}
          </div>

          <h2 className="text-[24px] font-bold leading-snug text-berry">
            {title}
          </h2>

          <p className="mt-2.5 text-sm font-normal leading-relaxed text-gray-dark-1">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}