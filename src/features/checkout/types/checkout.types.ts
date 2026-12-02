import type { CartItem, CartResponse } from "@/features/cart/types/cart";

export type CheckoutPaymentMethod = "CARD" | "CASH_ON_DELIVERY";
export type DeliveryService = "EVENT_DELIVERY" | "SELF_PICKUP";

export interface CheckoutPreviewPricing {
  deliveryFee: string;
  assemblyFee: string;
  photographyFee: string;
  djFee: string;
  refundableDeposit: string;
}

export interface CheckoutCartItemView extends CartItem {
  kind?: "package" | "single";
  rating?: number;
  colors?: string[];
  refundableDeposit?: string;
}

export type CheckoutCartView = Omit<CartResponse, "items"> & {
  items: CheckoutCartItemView[];
  previewOnly?: boolean;
  previewPricing?: CheckoutPreviewPricing;
};

export interface CheckoutFormValues {
  deliveryAt: string;
  contactPhone: string;
  deliveryAddress: string;
  cardNumber: string;
  cardExpiry: string;
  cardCvv: string;
  deliveryService: DeliveryService;
  assemblyService: boolean;
  photographyService: boolean;
  djService: boolean;
  acceptPolicy: boolean;
}

export interface CheckoutRequest {
  deliveryAddress: string;
  deliveryAt: string;
  notes: string | null;
  paymentMethod: CheckoutPaymentMethod;
}

export interface CheckoutOrder {
  id: number;
  status: string;
  totalAmount: string;
  createdAt: string;
  deliveryAt: string;
  [key: string]: unknown;
}

export interface CheckoutPayment {
  id: number;
  orderId: number;
  status: string;
  method: CheckoutPaymentMethod;
  amount: string;
  currency: string;
  provider: {
    type: "redirect" | string;
    redirectUrl?: string;
    expiresAt?: string;
    [key: string]: unknown;
  } | null;
}

export interface CheckoutResponse {
  data: {
    order: CheckoutOrder;
    payment: CheckoutPayment;
  };
}
