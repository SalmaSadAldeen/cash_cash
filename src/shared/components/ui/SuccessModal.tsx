"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  const router = useRouter();

  React.useEffect(() => {
    if (!open || !onClose) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose?.();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  React.useEffect(() => {
    if (!open) return;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [open]);

  if (!open) return null;

  const defaultIcon = (
    <span className="flex h-20 w-20 items-center justify-center rounded-full bg-success/15 p-2">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-success text-white">
        <Check className="h-8 w-8" strokeWidth={2.5} aria-hidden="true" />
      </span>
    </span>
  );

  const handleActionClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!actionHref) return;
    event.preventDefault();
    event.stopPropagation();
    onClose?.();
    router.push(actionHref);
  };

  return (
    <div
      role="presentation"
      onMouseDown={(event) => {
        if (onClose && event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-[999] grid place-items-center bg-black/45 px-4 font-sans backdrop-blur-xs"
    >
      <section
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-[460px] overflow-hidden rounded-[30px] border border-border bg-surface-bg px-7 py-10 text-center font-sans shadow-2xl sm:px-10"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[url('/images/checkout-bg.png')] bg-cover bg-center bg-no-repeat opacity-10"
        />

        <div className="relative z-10 flex flex-col items-center gap-7">
          <div className="flex items-center justify-center">
            {icon ?? defaultIcon}
          </div>

          <div className="flex max-w-[368px] flex-col items-center gap-3">
            <h2 className="w-full text-center font-sans text-[24px] font-bold leading-[1.25] tracking-normal text-berry-dark-2">
              {title}
            </h2>

            <p className="w-full text-center font-sans text-[15px] font-normal leading-[1.5] tracking-normal text-gray-dark-1">
              {description}
            </p>
          </div>

          {actionHref && actionLabel && (
            <Link
              href={actionHref}
              onClick={handleActionClick}
              className="inline-flex min-w-48 justify-center rounded-[100px] bg-berry px-7 py-3 font-sans text-sm font-bold text-white transition hover:bg-berry-dark-1"
            >
              {actionLabel}
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}