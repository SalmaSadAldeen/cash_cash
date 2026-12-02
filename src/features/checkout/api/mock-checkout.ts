import type {
  CheckoutCartView,
  CheckoutRequest,
  CheckoutResponse,
} from "../types/checkout.types";

export const mockCart: CheckoutCartView = {
  id: 0,
  totalItems: 2,
  totalAmount: "400.00",
  currency: "SYP",
  updatedAt: null,
  previewOnly: true,
  previewPricing: {
    deliveryFee: "25.00",
    assemblyFee: "1500.00",
    photographyFee: "1500.00",
    djFee: "1500.00",
    refundableDeposit: "130.00",
  },
  items: [
    {
      id: 1,
      productId: 42,
      name: "تنسيق طاولة عيد الميلاد",
      imageUrl: "/images/product-details-package-main.png",
      unitPrice: "200.00",
      quantity: 1,
      subtotal: "200.00",
      stock: 8,
      isAvailable: true,
      kind: "package",
      rating: 4.7,
      colors: ["#803e5a", "#f9dbad", "#fcb43e"],
      refundableDeposit: "65.00",
    },
    {
      id: 2,
      productId: 43,
      name: "قوس بالونات بألوان دافئة",
      imageUrl: "/images/product-details-one-main.png",
      unitPrice: "200.00",
      quantity: 1,
      subtotal: "200.00",
      stock: 5,
      isAvailable: true,
      kind: "package",
      rating: 4.7,
      colors: ["#391024", "#d8d8d8", "#a56881"],
      refundableDeposit: "65.00",
    },
  ],
};

export function createMockCheckoutResponse(
  payload: CheckoutRequest,
  amount: number
): CheckoutResponse {
  const totalAmount = amount.toFixed(2);
  return {
    data: {
      order: {
        id: 590,
        status: "pending",
        totalAmount,
        createdAt: new Date().toISOString(),
        deliveryAt: payload.deliveryAt,
      },
      payment: {
        id: 1,
        orderId: 590,
        status: "pending",
        method: payload.paymentMethod,
        amount: totalAmount,
        currency: "SYP",
        provider: null,
      },
    },
  };
}
