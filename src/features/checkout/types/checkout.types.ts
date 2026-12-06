import type { CartItem, CartResponse } from "@/features/cart/types/cart";

export type CheckoutPaymentMethod = "CARD" | "CASH_ON_DELIVERY";
export type DeliveryService = "EVENT_DELIVERY" | "SELF_PICKUP";

export interface CheckoutQuoteRequest {
  deliveryService: DeliveryService;
  assemblyService: boolean;
  photographyService: boolean;
  djService: boolean;
}

export interface CheckoutQuoteService {
  code?: string;
  name?: string;
  amount?: string | number;
  [key: string]: unknown;
}

export interface CheckoutQuote {
  currency?: string;
  productsAmount: string | number;
  services?:
    | CheckoutQuoteService[]
    | Record<
        string,
        string | number | { name?: string; amount?: string | number }
      >;

  servicesAmount: string | number;
  totalAmount: string | number;
  initialPayment: string | number;
  remainingAmount: string | number;
}

export interface CheckoutCartItemView extends CartItem {
  kind?: "package" | "single";
  productType?: "READY_MADE_PACKAGE" | "INDIVIDUAL_ITEMS" | null;
  rating?: number;
  colors?: string[];
}

export type CheckoutCartView = Omit<CartResponse, "items"> & {
  items: CheckoutCartItemView[];
};

/**
 * حقول الفورم في الواجهة (تتضمن خيارات واجهة ثابتة/محلية مثل deliveryService وخدمات الإضافة)
 */
export interface CheckoutFormValues {
  deliveryAt: string;
  contactPhone: string;
  deliveryAddress: string;
  paymentMethod: CheckoutPaymentMethod;
  cardNumber: string;
  cardExpiry: string;
  cardCvv: string;
  deliveryService: DeliveryService;
  assemblyService: boolean;
  photographyService: boolean;
  djService: boolean;
  notes?: string;
  acceptPolicy: boolean;
}

/**
 * الجسم المرسل فعلياً إلى POST /api/v1/orders/checkout (مطابق لـ CheckoutDto)
 */
export interface CheckoutRequest {
  deliveryAddress: string;
  deliveryAt: string;
  notes: string | null;
  paymentMethod: CheckoutPaymentMethod;
}

export interface CheckoutOrder {
  id: number;
  status: string;
  totalAmount: string | number;
  currency?: string;
  paidAmount?: string | number;
  remainingAmount?: string | number;
  paymentSummary?: {
    paymentId?: number;
    status?: string;
    method?: CheckoutPaymentMethod;
  };
  createdAt: string;
  deliveryAt: string;
  [key: string]: unknown;
}

export interface CheckoutPaymentProvider {
  type: "redirect" | string;
  redirectUrl?: string;
  expiresAt?: string;
  [key: string]: unknown;
}

export interface CheckoutPayment {
  id: number;
  orderId: number;
  status: string;
  method: CheckoutPaymentMethod;
  amount: string;
  currency: string;
  /** حسب S6-02: قد يكون null عند 201 في حال فشل/عدم توفر مزود الدفع */
  provider?: CheckoutPaymentProvider | null;
  paidAmount?: string | number;
}

export interface CheckoutResponseData {
  order: CheckoutOrder;
  payment: CheckoutPayment | null;
}

export interface CheckoutPaymentVerification {
  payment: CheckoutPayment;
  order?: Partial<CheckoutOrder>;
  status?: string;
  paidAmount?: string | number;
  remainingAmount?: string | number;
}

export interface CheckoutResponse {
  data: CheckoutResponseData;
  isIdempotentReplay?: boolean;
  requiresPaymentRetry?: boolean;
}

export interface CheckoutPendingPayment {
  orderId: number;
  paymentId: number;
  method: CheckoutPaymentMethod;
  orderStatus: string;
  totalAmount: string;
  currency: string;
  paymentStatus: string;
  paidAmount: string;
  remainingAmount: string;
  providerReference?: string;
}
