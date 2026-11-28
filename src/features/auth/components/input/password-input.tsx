"use client";

import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { FormInput, type FormInputProps } from "./form-input";

export type PasswordInputProps = Omit<FormInputProps, "type" | "leftElement">;

export const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ placeholder = "كلمة المرور", ...props }, ref) => {
    const [visible, setVisible] = React.useState(false);

    return (
      <FormInput
        ref={ref}
        type={visible ? "text" : "password"}
        placeholder={placeholder}
        leftElement={
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setVisible((prev) => !prev)}
            aria-label={visible ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
            className="flex items-center justify-center text-[var(--color-gray)] hover:text-[var(--color-gray-dark-2)] cursor-pointer"
          >
            {visible ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        }
        {...props}
      />
    );
  }
);

PasswordInput.displayName = "PasswordInput";