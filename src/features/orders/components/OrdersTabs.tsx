"use client";

import type { OrderTabCounts, OrderTabKey } from "../types/order";

export interface OrdersTabsProps {
  activeTab: OrderTabKey;
  counts: OrderTabCounts;
  onChange: (tab: OrderTabKey) => void;
}

const TABS: ReadonlyArray<{ key: OrderTabKey; label: string }> = [
  { key: "current", label: "الحالية" },
  { key: "completed", label: "المكتملة" },
  { key: "cancelled", label: "الملغية" },
];

export function OrdersTabs({ activeTab, counts, onChange }: OrdersTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="تبويبات الحجوزات"
      className="flex flex-wrap items-center gap-4 sm:gap-8 lg:gap-[64px]"
    >
      {TABS.map((tab) => {
        const isActive = activeTab === tab.key;
        const count = counts[tab.key] ?? 0;

        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.key)}
            style={{
              minWidth: "100px",
              minHeight: "37px",
              borderRadius: "100px",
              paddingTop: "8px",
              paddingBottom: "8px",
              paddingRight: "12px",
              paddingLeft: "12px",
            }}
            className={`inline-flex items-center justify-center gap-1.5 text-sm font-bold leading-none opacity-100 transition-colors ${
              isActive
                ? "bg-[#E6D7E2]/80 text-[var(--color-berry)]"
                : "bg-white/75 text-[var(--color-gray-dark-2)] hover:bg-white/95 hover:text-[var(--color-berry)]"
            }`}
          >
            <span>{tab.label}</span>
            <span dir="ltr">({count})</span>
          </button>
        );
      })}
    </div>
  );
}