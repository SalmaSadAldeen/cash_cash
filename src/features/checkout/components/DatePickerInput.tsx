"use client";

import * as React from "react";
import { CalendarDays } from "lucide-react";

interface DatePickerInputProps {
  value: string;
  onChange: (value: string) => void;
  minDate?: string; // YYYY-MM-DD
  placeholder?: string;
  hasError?: boolean;
  ariaInvalid?: boolean;
  ariaDescribedBy?: string;
}

function toIsoDate(ddMmYyyy: string): string {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(ddMmYyyy.trim());
  if (!match) return "";
  const [, day, month, year] = match;
  return `${year}-${month}-${day}`;
}

function toDisplayDate(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return "";
  const [, year, month, day] = match;
  return `${day}/${month}/${year}`;
}

function getLocalTodayIso(): string {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

export function DatePickerInput({
  value,
  onChange,
  minDate,
  placeholder = "dd/mm/yyyy",
  hasError = false,
  ariaInvalid,
  ariaDescribedBy,
}: DatePickerInputProps) {
  const nativeDateRef = React.useRef<HTMLInputElement | null>(null);
  const todayIso = React.useMemo(() => getLocalTodayIso(), []);

  const effectiveMin =
    minDate && todayIso
      ? minDate > todayIso
        ? minDate
        : todayIso
      : minDate || todayIso;

  function openCalendar() {
    const input = nativeDateRef.current;
    if (!input) return;

    try {
      if (typeof input.showPicker === "function") {
        input.showPicker();
        return;
      }
    } catch {
      // Fallback if showPicker is blocked by browser/state
    }

    input.focus({ preventScroll: true });
    input.click();
  }

  function handleNativeChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.value;
    if (!selected) return;
    if (effectiveMin && selected < effectiveMin) return;
    onChange(toDisplayDate(selected));
  }

  return (
    <div className="relative block w-full font-[system-ui,sans-serif]">
      <button
        type="button"
        onClick={openCalendar}
        aria-label="فتح التقويم"
        className="absolute top-1/2 right-4 z-10 flex h-4 w-4 -translate-y-1/2 cursor-pointer items-center justify-center text-[#8E8589] transition-colors hover:text-[#5F123A]"
      >
        <CalendarDays className="h-4 w-4" aria-hidden="true" />
      </button>

      <input
        type="text"
        inputMode="numeric"
        dir="ltr"
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="تاريخ المناسبة"
        className={`checkout-input flex h-12 w-full items-center rounded-[100px] border bg-white pr-11 pl-4 text-right font-[system-ui,sans-serif] text-[15px] font-medium text-[#1A1A1A] tabular-nums [font-variant-numeric:lining-nums] transition-all placeholder:font-normal placeholder:text-[#8E8589] hover:border-[#A56881] focus:border-[#803E5A] focus:outline-none focus:ring-1 focus:ring-[#803E5A] ${
          hasError
            ? "checkout-input-error border-danger focus:border-danger focus:ring-danger"
            : "border-[#E5DCE0]"
        }`}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
      />

      <input
        ref={nativeDateRef}
        type="date"
        aria-label="تاريخ المناسبة"
        autoComplete="off"
        tabIndex={-1}
        min={effectiveMin || undefined}
        value={toIsoDate(value)}
        onChange={handleNativeChange}
        className="pointer-events-none absolute top-1/2 right-3 h-8 w-8 -translate-y-1/2 opacity-0"
      />
    </div>
  );
}
