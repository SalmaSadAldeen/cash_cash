// src/features/cancel-order/components/CancelPolicyCard.tsx
"use client";

import * as React from "react";

export interface CancelPolicyCardProps {
  title: string;
  description: string;
  isActive: boolean;
  badgeText?: string;
}

export const CancelPolicyCard: React.FC<CancelPolicyCardProps> = ({
  title,
  description,
  isActive,
  badgeText = "ينطبق على حجزك",
}) => {
  return (
    <div
      className={`rounded-[16px] border p-4 transition-colors ${
        isActive
          ? "border-berry bg-berry/5"
          : "border-gray-light-2 bg-surface-bg"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-sans text-sm font-bold text-gray-dark-2">
          {title}
        </h3>
        {isActive && (
          <span className="shrink-0 rounded-[100px] bg-berry/10 px-2.5 py-0.5 font-sans text-xs font-medium text-berry">
            {badgeText}
          </span>
        )}
      </div>
      <p className="mt-1.5 font-sans text-xs leading-relaxed text-gray">
        {description}
      </p>
    </div>
  );
};