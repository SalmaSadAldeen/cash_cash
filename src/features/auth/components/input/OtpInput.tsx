// src/shared/components/form/otp-input.tsx
"use client";

import * as React from "react";
import { AlertCircle } from "lucide-react";

export interface OtpInputProps {
  length?: number;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
}

export function OtpInput({
  length = 5,
  value,
  onChange,
  error,
  disabled = false,
}: OtpInputProps) {
  const inputsRef = React.useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length }, (_, idx) => value[idx] ?? "");

  const updateDigit = (index: number, char: string) => {
    const clean = char.replace(/\D/g, "");
    const next = [...digits];
    next[index] = clean.slice(-1);
    onChange(next.join(""));

    if (clean && index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
    if (e.key === "ArrowLeft" && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
    if (e.key === "ArrowRight" && index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (!pasted) return;
    onChange(pasted);
    const focusIndex = Math.min(pasted.length, length - 1);
    inputsRef.current[focusIndex]?.focus();
  };

  return (
    <div className="w-full space-y-2 font-sans">
      <div dir="ltr" className="flex items-center justify-center gap-3">
        {digits.map((digit, index) => {
          const isFilled = Boolean(digit);
          const boxStyles = error
            ? "border-danger bg-surface-tint text-gray-dark-2"
            : isFilled
              ? "border-berry bg-background text-gray-dark-2"
              : "border-gray-light-2 bg-background text-gray-dark-2 focus:border-berry";

          return (
            <input
              key={index}
              ref={(el) => {
                inputsRef.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              disabled={disabled}
              value={digit}
              onChange={(e) => updateDigit(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={handlePaste}
              aria-label={`الخانة رقم ${index + 1}`}
              className={`h-12 w-12 rounded-2xl border text-center font-sans text-base font-bold outline-none transition-colors ${boxStyles}`}
            />
          );
        })}
      </div>

      {error && (
        <p
          role="alert"
          className="flex items-center justify-center gap-1.5 text-xs text-danger"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}