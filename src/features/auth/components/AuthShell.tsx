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
      className="no-scrollbar grid min-h-screen w-full grid-cols-1 scroll-smooth bg-checkout-bg font-sans lg:h-screen lg:grid-cols-2 lg:overflow-hidden"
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
        className="no-scrollbar flex flex-col items-center justify-center overflow-y-auto scroll-smooth bg-checkout-bg px-6 py-8 sm:px-12"
      >
        <div className="flex w-full max-w-[400px] flex-col gap-[64px] transition-all duration-300 ease-out">
          <div className="flex w-full max-w-[400px] flex-col items-center gap-[4px] text-center">
            {icon && (
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-surface-tint text-berry">
                {icon}
              </div>
            )}
            <h1 className="w-full text-[32px] font-bold leading-none tracking-normal text-gray-dark-2">
              {title}
            </h1>
            <p className="w-full text-sm font-normal leading-relaxed text-gray">
              {subtitle}
            </p>
          </div>

          <div className="w-full max-w-[400px]">{children}</div>
        </div>
      </div>
    </div>
  );
}