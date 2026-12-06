import type { Order, OrderItem } from "@/features/orders/types/order";

export type OrderLifecycleStatus =
  | "unknown"
  | "preparing"
  | "delivered"
  | "completed"
  | "cancelled";

export interface OrderDetailsProps {
  orderId: number | string;
}

export interface OrderDetailsHeaderProps {
  order: Order;
}

export interface OrderDetailsItemsListProps {
  items: OrderItem[];
  currencyLabel: string;
}

export interface OrderDetailsItemCardProps {
  item: OrderItem;
  currencyLabel: string;
}

export interface OrderDetailsDeliveryInfoProps {
  order: Order;
}

export interface OrderPricingLine {
  key: string;
  label: string;
  valueText: string;
}

export interface OrderDetailsPricingSummaryProps {
  order: Order;
  currencyLabel: string;
}

export interface OrderDetailsPaymentSectionProps {
  lifecycleStatus: OrderLifecycleStatus;
  paidAmountFormatted: string;
  remainingAmountFormatted: string;
  returnDueFormatted: string;
  refundAmountFormatted: string;
  totalPaidFormatted: string;
  cancelledAtText: string;
  whatsappHref: string;
  paymentMethod: string;
  firstPaymentTransactionId: string;
  firstPaymentPaidAtText: string;
  canCancelOrder: boolean;
  isCancelling: boolean;
  onCancelOrder?: () => void;
}