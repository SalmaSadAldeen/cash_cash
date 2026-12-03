"use client";

import * as React from "react";
import { AlertCircle } from "lucide-react";

export interface FormInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  tinted?: boolean;
  leftElement?: React.ReactNode;
  rightElement?: React.ReactNode;
}

export const FormInput = React.forwardRef<HTMLInputElement, FormInputProps>(
  (
    {
      id,
      label,
      error,
      tinted = false,
      leftElement,
      rightElement,
      className = "",
      disabled,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;

    const stateClass = error
      ? "border-danger bg-danger/10 text-gray-dark-2 placeholder:text-gray focus-within:border-danger"
      : disabled
        ? "border-gray-light-2 bg-transparent text-gray opacity-60 cursor-not-allowed"
        : tinted
          ? "border-berry/50 bg-transparent text-gray-dark-2 placeholder:text-gray-light-1 focus-within:border-berry/50"
          : "border-gray-light-2 bg-transparent text-gray-dark-2 placeholder:text-gray-light-1 focus-within:border-berry/50";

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
          className={`flex h-12 w-full items-center gap-2.5 overflow-hidden rounded-[24px] border px-3 py-2 transition-colors duration-150 ${stateClass} ${className}`}
        >
          {rightElement && <div className="shrink-0">{rightElement}</div>}

          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            className="h-full w-full bg-transparent text-sm font-light outline-none placeholder:font-light disabled:cursor-not-allowed"
            {...props}
          />

          {leftElement && <div className="shrink-0">{leftElement}</div>}
        </div>

        {error && (
          <p
            role="alert"
            className="flex items-center gap-1.5 px-3 text-xs text-danger"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>{error}</span>
          </p>
        )}
      </div>
    );
  }
);

FormInput.displayName = "FormInput";
