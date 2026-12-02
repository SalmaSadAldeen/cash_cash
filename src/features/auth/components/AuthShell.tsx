"use client";

import * as React from "react";
import Image from "next/image";

interface AuthShellProps {
  title: string;
  subtitle: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}

export function AuthShell({ title, subtitle, icon, children }: AuthShellProps) {
  return (
    <div
      dir="ltr"
      className="grid min-h-screen w-full grid-cols-1 bg-checkout-bg font-sans lg:grid-cols-2"
    >
      {/* اللوحة التوتية على اليسار مع الزينة بكامل وضوحها واللوغو */}
      <div className="relative hidden overflow-hidden bg-berry lg:flex lg:items-center lg:justify-center">
        <Image
          src="/images/bg-log.png"
          alt=""
          fill
          priority
          unoptimized
          className="pointer-events-none object-cover select-none"
        />

        <div className="relative z-10 flex flex-col items-center justify-center px-8">
          <Image
            src="/images/logo-light.png"
            alt="كش كش"
            width={260}
            height={300}
            priority
            unoptimized
            style={{ width: "auto", height: "auto" }}
            className="w-[220px] object-contain mix-blend-screen select-none xl:w-[260px]"
          />
        </div>
      </div>

      {/* قسم الفورم على اليمين */}
      <div
        dir="rtl"
        className="flex flex-col items-center justify-center bg-checkout-bg px-6 py-10 sm:px-12"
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
    </div>
  );
}