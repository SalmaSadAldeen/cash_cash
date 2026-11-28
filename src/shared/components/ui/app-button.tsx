// src/shared/components/ui/app-button.tsx
"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";

export interface AppButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "outline";
  isLoading?: boolean;
  loadingText?: string;
}

export const AppButton = React.forwardRef<HTMLButtonElement, AppButtonProps>(
  (
    {
      variant = "primary",
      isLoading = false,
      loadingText,
      disabled,
      className = "",
      children,
      type = "button",
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || isLoading;

    const variantClass =
      variant === "primary"
        ? isDisabled
          ? "bg-gray text-background cursor-not-allowed opacity-85"
          : "bg-berry text-background hover:bg-berry-dark-1 active:bg-berry-dark-2 cursor-pointer"
        : isDisabled
          ? "border border-gray-light-2 bg-transparent text-gray cursor-not-allowed"
          : "border border-berry bg-transparent text-berry hover:bg-berry/5 cursor-pointer";

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        className={`inline-flex h-12 w-full items-center justify-center gap-2 rounded-[24px] px-6 font-sans text-sm font-medium transition-colors select-none ${variantClass} ${className}`}
        {...props}
      >
        {isLoading && <Loader2 className="h-4 w-4 animate-spin shrink-0" />}
        <span>{isLoading && loadingText ? loadingText : children}</span>
      </button>
    );
  }
);

AppButton.displayName = "AppButton";