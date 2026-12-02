"use client";

import * as React from "react";
import Link from "next/link";
import { Check } from "lucide-react";

export interface SuccessModalProps {
  open: boolean;
  title: string;
  description: string;
  icon?: React.ReactNode;
  actionHref?: string;
  actionLabel?: string;
  onClose?: () => void;
}

export function SuccessModal({
  open,
  title,
  description,
  icon,
  actionHref,
  actionLabel,
  onClose,
}: SuccessModalProps) {
  if (!open) return null;

  const defaultIcon = (
    <span className="flex h-20 w-20 items-center justify-center rounded-full bg-success/15 p-2">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-success text-white">
        <Check className="h-8 w-8" strokeWidth={2.5} aria-hidden="true" />
      </span>
    </span>
  );

  return (
    <div
      role="presentation"
      onMouseDown={(event) => {
        if (onClose && event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 grid place-items-center bg-black/25 px-4"
    >
      <section
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-[460px] overflow-hidden rounded-[30px] border border-border bg-[#F6EBE5] px-7 py-10 text-center shadow-2xl sm:px-10"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[url('/images/checkout-bg.png')] bg-cover bg-center bg-no-repeat opacity-85"
        />

        <div className="relative z-10 flex flex-col items-center gap-8">
          <div className="flex items-center justify-center">
            {icon ?? defaultIcon}
          </div>

          <div className="flex max-w-[368px] flex-col items-center gap-3">
            <h2
              style={{ fontFamily: '"Nizar Cocon Kurdish", sans-serif' }}
              className="w-full text-center text-[24px] font-bold leading-none tracking-normal text-berry-dark-2"
            >
              {title}
            </h2>

            <p
              style={{ fontFamily: '"Nizar Cocon Kurdish", sans-serif' }}
              className="w-full text-center text-[16px] font-light leading-snug tracking-normal text-gray-dark-1"
            >
              {description}
            </p>
          </div>

          {actionHref && actionLabel && (
            <Link
              href={actionHref}
              className="inline-flex min-w-48 justify-center rounded-[100px] bg-berry px-7 py-3 text-sm font-bold text-white transition hover:bg-berry-dark-1"
            >
              {actionLabel}
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}