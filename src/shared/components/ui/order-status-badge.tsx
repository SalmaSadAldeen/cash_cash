"use client";

export type BadgeStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "out_for_delivery"
  | "shipped"
  | "completed"
  | "delivered"
  | "cancelled"
  | (string & {});

export interface OrderStatusBadgeProps {
  status?: BadgeStatus;
}

export interface OrderStatusBadgeState {
  status: BadgeStatus;
}

interface StatusStyleConfig {
  label: string;
  className: string;
}

const STATUS_STYLES: Record<string, StatusStyleConfig> = {
  pending: {
    label: "قيد التجهيز",
    className: "bg-[#FFF3E6] text-[#A85A14]",
  },
  confirmed: {
    label: "قيد التجهيز",
    className: "bg-[#FFF3E6] text-[#A85A14]",
  },
  preparing: {
    label: "قيد التجهيز",
    className: "bg-[#FFF3E6] text-[#A85A14]",
  },
  out_for_delivery: {
    label: "قيد التجهيز",
    className: "bg-[#FFF3E6] text-[#A85A14]",
  },
  shipped: {
    label: "قيد التجهيز",
    className: "bg-[#FFF3E6] text-[#A85A14]",
  },
  completed: {
    label: "مكتمل",
    className: "bg-[#E8F8EE] text-[#1E7E45]",
  },
  delivered: {
    label: "تم التسليم",
    className: "bg-[#EAF4FC] text-[#1D6FA5]",
  },
  cancelled: {
    label: "ملغي",
    className: "bg-[#FDECEC] text-[#C83E3E]",
  },
};

export function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  if (!status) return null;
  const normalizedKey = String(status).toLowerCase();
  const config = STATUS_STYLES[normalizedKey] ?? {
    label: "قيد التجهيز",
    className: "bg-[#FFF3E6] text-[#A85A14]",
  };

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full px-3.5 py-1 text-xs font-bold leading-none ${config.className}`}
    >
      {config.label}
    </span>
  );
}