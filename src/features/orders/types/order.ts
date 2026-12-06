export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "out_for_delivery"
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
  productId?: number;
  name: string;
  quantity?: number;
  unitPrice?: number;
  subtotal?: number;
  image?: string;
  imageUrl?: string;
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
  latitude?: number;
  longitude?: number;
}

export interface Order {
  id: number;
  userId?: number;
  orderNumber?: string;
  status?: OrderStatus | string;
  displayStatus?: string;
  productsAmount?: number;
  servicesAmount?: number;
  totalAmount?: number;
  paidAmount?: number;
  remainingAmount?: number;
  currency?: string;
  createdAt?: string;
  updatedAt?: string;
  receivedAt?: string;
  completedAt?: string;
  cashReceivedAt?: string;
  cashAmount?: number | null;
  eventDateLabel?: string;
  fulfillmentKind?: "delivery" | "pickup" | string;
  fulfillmentLabel?: string;
  canCancel?: boolean;
  delivery?: OrderDeliveryInfo;
  pricing?: OrderPricingBreakdown;
  paymentSummary?: {
    paymentId?: number;
    status?: string;
    method?: string;
  };
  firstPayment?: {
    method?: string;
    transactionId?: string;
    paidAt?: string;
  };
  items: OrderItem[];
  services?: string[] | Array<{
    code: string;
    name: string;
    pricingType: string;
    baseAmount: string | number;
    amount: string | number;
  }>;
  cancellation?: {
    cancelledAt?: string;
    policyCode?: string;
    totalAmount?: string | number;
    paidAmount?: string | number;
    deductionRate?: number;
    deductionAmount?: string | number;
    refundAmount?: string | number;
    refundStatus?: string;
    refundReference?: string;
  };
  returnDueAmount?: number;
  refundAmount?: number;
  totalPaidAmount?: number;
  refundableDepositAmount?: number;
  cancelledAt?: string;
  supportPhone?: string;
}
export interface OrdersListResponse {
  data: Order[];
  meta?: {
    page: number;
    limit: number;
    returnedCount?: number;
    total?: number;
    totalPages?: number;
  };
  total?: number;
  page?: number;
  limit?: number;
}