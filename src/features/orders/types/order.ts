export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "shipped"
  | "delivered"
  | "completed"
  | "cancelled";

export type OrderTabKey = "current" | "completed" | "cancelled";

export interface OrderTabCounts {
  current: number;
  completed: number;
  cancelled: number;
}

export interface OrderItem {
  id: number | string;
  name: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  image?: string;
  kind?: "package" | "piece";
  kindLabel?: string;
  color?: string;
  personsCount?: number;
  assemblyGuideUrl?: string;
}

export interface OrderPricingBreakdown {
  itemsRental?: number;
  deliveryFee?: number;
  assemblyFee?: number;
  photographyFee?: number;
  djFee?: number;
  depositAmount?: number;
  depositRefundable?: boolean;
  currency?: string;
}

export interface OrderDeliveryInfo {
  address?: string;
  deliveryAt?: string;
  notes?: string;
}

export interface Order {
  id: number;
  orderNumber?: string;
  status: OrderStatus | string;
  totalAmount: number;
  currency?: string;
  createdAt?: string;
  eventDateLabel?: string;
  fulfillmentKind?: "delivery" | "pickup" | string;
  fulfillmentLabel?: string;
  canCancel?: boolean;
  delivery?: OrderDeliveryInfo;
  pricing?: OrderPricingBreakdown;
  items: OrderItem[];
  services?: string[];
}
export interface OrdersListResponse {
  data: Order[];
  total?: number;
  page?: number;
  limit?: number;
}