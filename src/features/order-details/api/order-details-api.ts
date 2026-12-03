import type { Order } from "@/features/orders/types/order";

export interface OrderDetailsApiResponse {
  data?: Order;
}

const BASE_ITEMS: Order["items"] = [
  {
    id: "pkg-1",
    name: "اسم الزينة هنا",
    quantity: 1,
    unitPrice: 1420,
    subtotal: 1420,
    kind: "package",
    kindLabel: "بكج",
    color: "#5F123A",
    personsCount: 10,
    assemblyGuideUrl: "/guides/package-assembly.pdf",
  },
  {
    id: "piece-1",
    name: "اسم الزينة هنا",
    quantity: 10,
    unitPrice: 142,
    subtotal: 1420,
    kind: "piece",
    kindLabel: "قطعة",
    color: "#5F123A",
  },
  {
    id: "piece-2",
    name: "اسم الزينة هنا",
    quantity: 10,
    unitPrice: 142,
    subtotal: 1420,
    kind: "piece",
    kindLabel: "قطعة",
    color: "#5F123A",
  },
];

const MOCK_ORDERS_DETAILS: Record<string, Order> = {
  "101": {
    id: 101,
    orderNumber: "#10425",
    status: "preparing",
    totalAmount: 515,
    currency: "ل.س.ج",
    createdAt: "2025-03-12T10:00:00.000Z",
    eventDateLabel: "20 مارس 2025",
    fulfillmentKind: "delivery",
    fulfillmentLabel: "توصيل لموقع الحفل",
    canCancel: true,
    delivery: {
      address: "أبو رمانة، شارع الجلاء، بناء رقم 14، الطابق الثاني، دمشق",
      deliveryAt: "2025-03-20T16:00:00.000Z",
    },
    pricing: {
      itemsRental: 325,
      deliveryFee: 45,
      assemblyFee: 60,
      photographyFee: 85,
      djFee: 85,
      depositAmount: 430,
      depositRefundable: true,
      currency: "ل.س.ج",
    },
    items: BASE_ITEMS,
  },
  "102": {
    id: 102,
    orderNumber: "#10425",
    status: "preparing",
    totalAmount: 515,
    currency: "ل.س.ج",
    createdAt: "2025-03-12T10:00:00.000Z",
    eventDateLabel: "20 مارس 2025",
    fulfillmentKind: "pickup",
    fulfillmentLabel: "استلام من المركز",
    canCancel: false,
    delivery: {
      address: "فرع كشكش الرئيسي",
      deliveryAt: "2025-03-20T16:00:00.000Z",
    },
    pricing: {
      itemsRental: 325,
      deliveryFee: 45,
      assemblyFee: 60,
      photographyFee: 85,
      djFee: 85,
      depositAmount: 430,
      depositRefundable: true,
      currency: "ل.س.ج",
    },
    items: BASE_ITEMS,
  },
  "103": {
    id: 103,
    orderNumber: "#ORD-103",
    status: "delivered",
    totalAmount: 515,
    currency: "ل.س.ج",
    createdAt: "2025-03-12T10:00:00.000Z",
    eventDateLabel: "20 مارس 2025",
    fulfillmentKind: "delivery",
    fulfillmentLabel: "توصيل لموقع الحفل",
    canCancel: false,
    delivery: {
      address: "أبو رمانة، شارع الجلاء، بناء رقم 14، الطابق الثاني، دمشق",
      deliveryAt: "2025-03-20T16:00:00.000Z",
    },
    pricing: {
      itemsRental: 325,
      deliveryFee: 45,
      assemblyFee: 60,
      photographyFee: 85,
      djFee: 85,
      depositAmount: 430,
      depositRefundable: true,
      currency: "ل.س.ج",
    },
    items: BASE_ITEMS,
  },
  "104": {
    id: 104,
    orderNumber: "#ORD-104",
    status: "cancelled",
    totalAmount: 515,
    currency: "ل.س.ج",
    createdAt: "2025-03-12T10:00:00.000Z",
    eventDateLabel: "20 مارس 2025",
    fulfillmentKind: "delivery",
    fulfillmentLabel: "توصيل لموقع الحفل",
    canCancel: false,
    delivery: {
      address: "أبو رمانة، شارع الجلاء، بناء رقم 14، الطابق الثاني، دمشق",
      deliveryAt: "2025-03-20T16:00:00.000Z",
    },
    pricing: {
      itemsRental: 325,
      deliveryFee: 45,
      assemblyFee: 60,
      photographyFee: 85,
      djFee: 85,
      depositAmount: 430,
      depositRefundable: true,
      currency: "ل.س.ج",
    },
    items: BASE_ITEMS,
  },
  "105": {
    id: 105,
    orderNumber: "#ORD-105",
    status: "completed",
    totalAmount: 515,
    currency: "ل.س.ج",
    createdAt: "2025-03-12T10:00:00.000Z",
    eventDateLabel: "20 مارس 2025",
    fulfillmentKind: "delivery",
    fulfillmentLabel: "توصيل لموقع الحفل",
    canCancel: false,
    delivery: {
      address: "أبو رمانة، شارع الجلاء، بناء رقم 14، الطابق الثاني، دمشق",
      deliveryAt: "2025-03-20T16:00:00.000Z",
    },
    pricing: {
      itemsRental: 325,
      deliveryFee: 45,
      assemblyFee: 60,
      photographyFee: 85,
      djFee: 85,
      depositAmount: 430,
      depositRefundable: true,
      currency: "ل.س.ج",
    },
    items: BASE_ITEMS,
  },
};

function buildFallbackOrder(normalizedId: string): Order {
  const numericId = Number(normalizedId);
  const safeId =
    Number.isFinite(numericId) && numericId > 0 ? numericId : 101;

  return {
    ...MOCK_ORDERS_DETAILS["101"],
    id: safeId,
    orderNumber: `#${safeId}`,
  };
}

export async function getOrderDetails(
  orderId: number | string
): Promise<Order> {
  const normalizedId = String(orderId).trim();

  await new Promise((resolve) => {
    setTimeout(resolve, 200);
  });

  if (MOCK_ORDERS_DETAILS[normalizedId]) {
    return MOCK_ORDERS_DETAILS[normalizedId];
  }

  return buildFallbackOrder(normalizedId);
}