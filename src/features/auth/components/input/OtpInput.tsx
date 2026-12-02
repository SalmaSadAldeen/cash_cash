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
  length = 6,
  value,
  onChange,
  error,
  disabled = false,
}: OtpInputProps) {
  const inputsRef = React.useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length }, (_, idx) => value[idx] ?? "");

  const focusBox = (index: number) => {
    window.requestAnimationFrame(() => {
      inputsRef.current[index]?.focus();
      inputsRef.current[index]?.select();
    });
  };

  const updateDigit = (index: number, char: string) => {
    const clean = char.replace(/\D/g, "");
    const next = [...digits];

    if (!clean) {
      next[index] = "";
      onChange(next.join(""));
      return;
    }

    next[index] = clean.slice(-1);
    onChange(next.join(""));

    if (index < length - 1) {
      focusBox(index + 1);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (digits[index]) {
        const next = [...digits];
        next[index] = "";
        onChange(next.join(""));
      } else if (index > 0) {
        const next = [...digits];
        next[index - 1] = "";
        onChange(next.join(""));
        focusBox(index - 1);
      }
      e.preventDefault();
      return;
    }

    if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      focusBox(index - 1);
    }

    if (e.key === "ArrowRight" && index < length - 1) {
      e.preventDefault();
      focusBox(index + 1);
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, length);
    if (!pasted) return;
    onChange(pasted);
    const focusIndex = Math.min(pasted.length, length - 1);
    focusBox(focusIndex);
  };

  return (
    <div className="w-full space-y-2 font-sans">
      <div dir="ltr" className="flex items-center justify-center gap-3">
        {digits.map((digit, index) => {
          const isFilled = Boolean(digit);
          const boxStyles = error
            ? "border-danger bg-danger/10 text-gray-dark-2 focus:border-danger"
            : isFilled
              ? "border-berry/50 bg-transparent text-gray-dark-2 focus:border-berry/50"
              : "border-gray-light-2 bg-transparent text-gray-dark-2 focus:border-berry/50";

          return (
            <input
              key={index}
              ref={(el) => {
                inputsRef.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              maxLength={1}
              disabled={disabled}
              value={digit}
              onChange={(e) => updateDigit(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={handlePaste}
              onFocus={(e) => e.currentTarget.select()}
              aria-label={`الخانة رقم ${index + 1}`}
              className={`h-12 w-12 rounded-2xl border text-center font-sans text-base font-bold outline-none transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60 ${boxStyles}`}
            />
          );
        })}
      </div>

      {error && (
        <p
          role="alert"
          dir="rtl"
          className="flex w-full items-center justify-start gap-1.5 px-1 text-right text-xs text-danger"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}