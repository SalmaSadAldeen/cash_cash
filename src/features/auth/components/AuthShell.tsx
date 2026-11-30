"use client";

import * as React from "react";

interface AuthShellProps {
  title: string;
  subtitle: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}

export function AuthShell({ title, subtitle, icon, children }: AuthShellProps) {
  return (
    <div dir="ltr" className="grid min-h-screen w-full grid-cols-1 bg-background font-sans lg:grid-cols-2">
      <div
        dir="rtl"
        className="flex flex-col items-center justify-center px-6 py-10 sm:px-12"
      >
        <div className="w-full max-w-[400px]">
          <div className="mb-7 flex flex-col items-center text-center">
            {icon && (
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-surface-tint text-berry">
                {icon}
              </div>
            )}
            <h1 className="text-[32px] font-bold leading-none tracking-normal text-gray-dark-2">
              {title}
            </h1>
            <p className="mt-2.5 text-sm font-normal leading-relaxed text-gray">
              {subtitle}
            </p>
          </div>

          {children}
        </div>
      </div>

      <div className="hidden bg-berry lg:block" />
    </div>
  );
}