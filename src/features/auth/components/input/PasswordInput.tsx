"use client";

import * as React from "react";
import Image from "next/image";
import { FormInput, type FormInputProps } from "./FormInput";

export type PasswordInputProps = Omit<FormInputProps, "type" | "leftElement">;

export const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ placeholder = "كلمة المرور", disabled, ...props }, ref) => {
    const [visible, setVisible] = React.useState(false);

    const toggleVisibility = (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      if (disabled) return;
      setVisible((prev) => !prev);
    };

    const iconSrc = visible
      ? "/icons/password-icon.svg"
      : "/icons/password-hide-icon.svg";

    return (
      <FormInput
        ref={ref}
        type={visible ? "text" : "password"}
        placeholder={placeholder}
        disabled={disabled}
        leftElement={
          <button
            type="button"
            disabled={disabled}
            onMouseDown={(e) => e.preventDefault()}
            onClick={toggleVisibility}
            aria-pressed={visible}
            aria-label={visible ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
            className="relative z-10 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Image
              src={iconSrc}
              alt=""
              width={18}
              height={18}
              unoptimized
              style={{ width: "auto", height: "auto" }}
              className="pointer-events-none h-4 w-4 select-none object-contain"
            />
          </button>
        }
        {...props}
      />
    );
  }
);

PasswordInput.displayName = "PasswordInput";