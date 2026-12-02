"use client";

import * as React from "react";
import Image from "next/image";
import { AlertCircle } from "lucide-react";

export interface PhoneInputProps {
  id?: string;
  label?: string;
  value?: string;
  onChange?: (fullPhone: string) => void;
  onBlur?: () => void;
  error?: string;
  tinted?: boolean;
  disabled?: boolean;
  placeholder?: string;
}

function formatLocalDigits(digits: string): string {
  const clean = digits.replace(/\D/g, "").slice(0, 9);
  const parts: string[] = [];
  if (clean.length > 0) parts.push(clean.slice(0, 3));
  if (clean.length > 3) parts.push(clean.slice(3, 6));
  if (clean.length > 6) parts.push(clean.slice(6, 9));
  return parts.join(" ");
}

export const PhoneInput = React.forwardRef<HTMLInputElement, PhoneInputProps>(
  (
    {
      id,
      label = "رقم الهاتف",
      value = "",
      onChange,
      onBlur,
      error,
      tinted = false,
      disabled = false,
      placeholder = "9XX XXX XXX",
    },
    ref
  ) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;

    const rawDigits = value.startsWith("+963")
      ? value.slice(4)
      : value.replace(/^\+?963/, "");

    const formattedDisplay = formatLocalDigits(rawDigits);

    const handleLocalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const onlyDigits = e.target.value.replace(/\D/g, "").slice(0, 9);
      onChange?.(onlyDigits ? `+963${onlyDigits}` : "");
    };

    const stateClasses = error
      ? "border-danger bg-danger/10 text-gray-dark-2 focus-within:border-danger"
      : disabled
        ? "border-gray-light-2 bg-transparent text-gray opacity-60 cursor-not-allowed"
        : tinted
          ? "border-berry/50 bg-transparent text-gray-dark-2 focus-within:border-berry/50"
          : "border-gray-light-2 bg-transparent text-gray-dark-2 focus-within:border-berry/50";

    return (
      <div className="w-full space-y-1.5 font-sans">
        {label && (
          <label
            htmlFor={inputId}
            className="block px-3 text-right text-sm font-normal text-gray-dark-1"
          >
            {label}
          </label>
        )}

        <div
          dir="ltr"
          className={`flex h-12 w-full items-center gap-2.5 rounded-[24px] border px-3 py-2 transition-colors duration-150 ${stateClasses}`}
        >
          <div className="flex shrink-0 select-none items-center gap-1.5">
            <Image
              src="/icons/twemoji_flag-syria.svg"
              alt=""
              width={20}
              height={16}
              unoptimized
              style={{ width: "auto", height: "auto" }}
              className="h-4 w-5 shrink-0 object-contain"
            />
            <span className="text-sm font-normal text-gray-dark-2">+963</span>
          </div>

          <span className="h-5 w-px shrink-0 bg-gray-light-2" />

          <input
            ref={ref}
            id={inputId}
            type="tel"
            inputMode="numeric"
            disabled={disabled}
            value={formattedDisplay}
            onChange={handleLocalChange}
            onBlur={onBlur}
            placeholder={placeholder}
            aria-invalid={Boolean(error)}
            className="h-full w-full bg-transparent text-left font-sans text-sm outline-none placeholder:text-gray-light-1 disabled:cursor-not-allowed"
          />
        </div>

        {error && (
          <p
            role="alert"
            dir="rtl"
            className="flex items-center gap-1.5 px-3 text-xs text-danger"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <bdi>{error}</bdi>
          </p>
        )}
      </div>
    );
  }
);

PhoneInput.displayName = "PhoneInput";