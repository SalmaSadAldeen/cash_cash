import { client } from "@/shared";
import type { Order, OrderStatus, OrdersListResponse } from "../types/order";

export interface FetchOrdersParams {
  status?: OrderStatus;
  page?: number;
  limit?: number;
  sort?: "createdAt" | "totalAmount";
  order?: "asc" | "desc";
}

export const TEST_DELIVERED_ORDER_ID = -101;
export const TEST_COMPLETED_ORDER_ID = -102;

function unwrapOrderPayload<T>(payload: T | { data?: T }): T {
  if (
    payload &&
    typeof payload === "object" &&
    "data" in payload &&
    payload.data &&
    typeof payload.data === "object"
  ) {
    return payload.data as T;
  }
  return payload as T;
}

function toOptionalNumber(value: unknown): number | undefined {
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return undefined;
}

export function mapOrderApiPayload(raw: Record<string, unknown>): Order {
  // Missing array fields are represented as [] because they are absent from the backend response.
  const rawItems = Array.isArray(raw.items) ? raw.items : [];
  const rawServices = Array.isArray(raw.services) ? raw.services : [];
  const delivery =
    raw.delivery && typeof raw.delivery === "object"
      ? (raw.delivery as Record<string, unknown>)
      : undefined;
  const paymentSummary =
    raw.paymentSummary && typeof raw.paymentSummary === "object"
      ? (raw.paymentSummary as Record<string, unknown>)
      : undefined;
  const firstPayment =
    raw.firstPayment && typeof raw.firstPayment === "object"
      ? (raw.firstPayment as Record<string, unknown>)
      : undefined;
  // Missing firstPayment fields remain undefined when absent from the backend response.
  const cancellation =
    raw.cancellation && typeof raw.cancellation === "object"
      ? (raw.cancellation as Record<string, unknown>)
      : undefined;

  const services = rawServices
    .map((service) => {
      if (!service || typeof service !== "object") return "";
      const value = service as Record<string, unknown>;
      return typeof value.name === "string" ? value.name : "";
    })
    .filter(Boolean);

  const serviceDetails = rawServices
    .map((service) => {
      if (!service || typeof service !== "object") return null;
      const value = service as Record<string, unknown>;
      if (typeof value.code !== "string" || typeof value.name !== "string")
        return null;
      return {
        code: String(value.code ?? ""),
        name: String(value.name ?? ""),
        pricingType: String(value.pricingType ?? ""),
        baseAmount: value.baseAmount as string | number,
        amount: value.amount as string | number,
      };
    })
    .filter(
      (service): service is NonNullable<typeof service> => service !== null
    );

  const items = rawItems
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const value = item as Record<string, unknown>;
      if (typeof value.id !== "number" && typeof value.id !== "string")
        return null;
      if (typeof value.name !== "string") return null;
      return {
        id: value.id as number | string,
        productId:
          typeof value.productId === "number" ? value.productId : undefined,
        name: String(value.name ?? ""),
        quantity: toOptionalNumber(value.quantity),
        unitPrice: toOptionalNumber(value.unitPrice),
        subtotal: toOptionalNumber(value.subtotal),
        image: typeof value.imageUrl === "string" ? value.imageUrl : undefined,
        imageUrl:
          typeof value.imageUrl === "string" ? value.imageUrl : undefined,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const totalAmount = toOptionalNumber(raw.totalAmount);
  const paidAmount = toOptionalNumber(raw.paidAmount);
  const remainingAmount = toOptionalNumber(raw.remainingAmount);
  const refundAmount = cancellation
    ? toOptionalNumber(cancellation.refundAmount)
    : undefined;

  const sumServiceAmount = (codeFragment: string): number | undefined => {
    const matching = serviceDetails.filter((service) =>
      service.code.toUpperCase().includes(codeFragment)
    );
    if (matching.length === 0) return undefined;
    const amounts = matching
      .map((service) => toOptionalNumber(service.amount))
      .filter((amount): amount is number => typeof amount === "number");
    return amounts.length > 0
      ? amounts.reduce((sum, amount) => sum + amount, 0)
      : undefined;
  };

  const deliveryFee = sumServiceAmount("DELIVERY");
  const assemblyFee = sumServiceAmount("INSTALL");
  const photographyFee = sumServiceAmount("PHOTO");
  const djFee = sumServiceAmount("DJ");

  return {
    id: raw.id as number,
    userId: typeof raw.userId === "number" ? raw.userId : undefined,
    orderNumber:
      typeof raw.orderNumber === "string" ? raw.orderNumber : undefined,
    status: typeof raw.status === "string" ? raw.status : undefined,
    displayStatus:
      typeof raw.displayStatus === "string" ? raw.displayStatus : undefined,
    productsAmount: toOptionalNumber(raw.productsAmount),
    servicesAmount: toOptionalNumber(raw.servicesAmount),
    totalAmount,
    paidAmount,
    remainingAmount,
    currency: typeof raw.currency === "string" ? raw.currency : undefined,
    createdAt: typeof raw.createdAt === "string" ? raw.createdAt : undefined,
    updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : undefined,
    receivedAt: typeof raw.receivedAt === "string" ? raw.receivedAt : undefined,
    completedAt:
      typeof raw.completedAt === "string" ? raw.completedAt : undefined,
    cashReceivedAt:
      typeof raw.cashReceivedAt === "string" ? raw.cashReceivedAt : undefined,
    cashAmount: typeof raw.cashAmount === "number" ? raw.cashAmount : null,
    // Missing event/fulfillment fields remain undefined because they are absent from the backend response.
    eventDateLabel:
      typeof raw.eventDateLabel === "string" ? raw.eventDateLabel : undefined,
    fulfillmentKind:
      typeof raw.fulfillmentKind === "string" ? raw.fulfillmentKind : undefined,
    fulfillmentLabel:
      typeof raw.fulfillmentLabel === "string"
        ? raw.fulfillmentLabel
        : undefined,
    canCancel: typeof raw.canCancel === "boolean" ? raw.canCancel : undefined,
    delivery: delivery
      ? {
          address:
            typeof delivery.address === "string" ? delivery.address : undefined,
          deliveryAt:
            typeof delivery.deliveryAt === "string"
              ? delivery.deliveryAt
              : undefined,
          notes:
            typeof delivery.notes === "string" ? delivery.notes : undefined,
          latitude:
            typeof delivery.latitude === "number"
              ? delivery.latitude
              : undefined,
          longitude:
            typeof delivery.longitude === "number"
              ? delivery.longitude
              : undefined,
        }
      : undefined,
    pricing: {
      itemsRental: toOptionalNumber(raw.productsAmount),
      deliveryFee,
      assemblyFee,
      photographyFee,
      djFee,
      depositAmount: paidAmount,
      currency: typeof raw.currency === "string" ? raw.currency : undefined,
    },
    paymentSummary: paymentSummary
      ? {
          paymentId: toOptionalNumber(paymentSummary.paymentId),
          status:
            typeof paymentSummary.status === "string"
              ? paymentSummary.status
              : undefined,
          method:
            typeof paymentSummary.method === "string"
              ? paymentSummary.method
              : undefined,
        }
      : undefined,
    firstPayment: firstPayment
      ? {
          method:
            typeof firstPayment.method === "string"
              ? firstPayment.method
              : undefined,
          transactionId:
            typeof firstPayment.transactionId === "string"
              ? firstPayment.transactionId
              : undefined,
          paidAt:
            typeof firstPayment.paidAt === "string"
              ? firstPayment.paidAt
              : undefined,
        }
      : undefined,
    items,
    services: serviceDetails.length > 0 ? serviceDetails : services,
    cancellation: cancellation
      ? {
          cancelledAt:
            typeof cancellation.cancelledAt === "string"
              ? cancellation.cancelledAt
              : undefined,
          policyCode:
            typeof cancellation.policyCode === "string"
              ? cancellation.policyCode
              : undefined,
          totalAmount: cancellation.totalAmount as string | number,
          paidAmount: cancellation.paidAmount as string | number,
          deductionRate:
            typeof cancellation.deductionRate === "number"
              ? cancellation.deductionRate
              : undefined,
          deductionAmount: cancellation.deductionAmount as string | number,
          refundAmount: cancellation.refundAmount as string | number,
          refundStatus:
            typeof cancellation.refundStatus === "string"
              ? cancellation.refundStatus
              : undefined,
          refundReference:
            typeof cancellation.refundReference === "string"
              ? cancellation.refundReference
              : undefined,
        }
      : undefined,
    returnDueAmount: toOptionalNumber(raw.returnDueAmount),
    refundAmount,
    totalPaidAmount: toOptionalNumber(raw.totalPaidAmount),
    refundableDepositAmount: toOptionalNumber(raw.refundableDepositAmount),
    cancelledAt:
      typeof raw.cancelledAt === "string"
        ? raw.cancelledAt
        : typeof cancellation?.cancelledAt === "string"
          ? cancellation.cancelledAt
          : undefined,
    supportPhone:
      typeof raw.supportPhone === "string" ? raw.supportPhone : undefined,
  };
}

function buildTestOrderFromRealOrder(
  baseOrder: Order,
  testId: number,
  status: "delivered" | "completed"
): Order {
  const nowIso = new Date().toISOString();
  return {
    ...baseOrder,
    id: testId,
    status,
    canCancel: false,
    receivedAt: baseOrder.receivedAt ?? nowIso,
    completedAt:
      status === "completed" ? (baseOrder.completedAt ?? nowIso) : undefined,
    delivery: baseOrder.delivery
      ? {
          ...baseOrder.delivery,
          address: baseOrder.delivery.address,
          latitude: baseOrder.delivery.latitude,
          longitude: baseOrder.delivery.longitude,
        }
      : undefined,
  };
}
export async function fetchOrders(
  params: FetchOrdersParams = {}
): Promise<OrdersListResponse> {
  const response = await client.api.get<
    { data?: unknown[]; meta?: OrdersListResponse["meta"] } | unknown[]
  >("/orders/", {
    params,
  });
  const payload = response.data;

  const rawList = Array.isArray(payload)
    ? payload
    : Array.isArray(payload.data)
      ? payload.data
      : [];

  const mappedOrders = rawList
    .filter(
      (item): item is Record<string, unknown> =>
        Boolean(item) && typeof item === "object"
    )
    .filter((item) => typeof item.id === "number")
    .map(mapOrderApiPayload);

  const baseOrder = mappedOrders[0];
  const previewOrders: Order[] = baseOrder
    ? [
        buildTestOrderFromRealOrder(
          baseOrder,
          TEST_DELIVERED_ORDER_ID,
          "delivered"
        ),
        buildTestOrderFromRealOrder(
          baseOrder,
          TEST_COMPLETED_ORDER_ID,
          "completed"
        ),
      ]
    : [];

  const combinedOrders = [...previewOrders, ...mappedOrders];

  if (Array.isArray(payload)) {
    return {
      data: combinedOrders,
    };
  }

  return {
    data: combinedOrders,
    meta: payload.meta,
  };
}

export async function fetchAllOrders(): Promise<OrdersListResponse> {
  const response = await fetchOrders({ page: 1, limit: 10 });
  return {
    data: response.data,
    meta: response.meta,
  };
}

export async function fetchOrderById(orderId: number | string): Promise<Order> {
  const numericId = Number(orderId);

  if (
    numericId === TEST_DELIVERED_ORDER_ID ||
    numericId === TEST_COMPLETED_ORDER_ID
  ) {
    const listResponse = await fetchOrders({ page: 1, limit: 1 });
    const firstRealOrder = listResponse.data.find(
      (item) =>
        item.id !== TEST_DELIVERED_ORDER_ID &&
        item.id !== TEST_COMPLETED_ORDER_ID
    );
    if (!firstRealOrder) {
      throw new Error("NO_REAL_ORDER_AVAILABLE_FOR_PREVIEW");
    }

    return buildTestOrderFromRealOrder(
      firstRealOrder,
      numericId,
      numericId === TEST_COMPLETED_ORDER_ID ? "completed" : "delivered"
    );
  }

  const response = await client.api.get<
    { data?: Record<string, unknown> } | Record<string, unknown>
  >(`/orders/${orderId}/`);
  const payload = unwrapOrderPayload(response.data);
  if (typeof payload.id !== "number") {
    // The backend response is missing the order id; return no invented order data.
    throw new Error("ORDER_ID_MISSING_FROM_BACKEND");
  }
  return mapOrderApiPayload(payload);
}

export async function cancelOrderById(
  orderId: number | string
): Promise<Partial<Order>> {
  const response = await client.api.delete<
    { data?: Partial<Order> } | Partial<Order>
  >(`/orders/${orderId}`);
  return unwrapOrderPayload(response.data);
}