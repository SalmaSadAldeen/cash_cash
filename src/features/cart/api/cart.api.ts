import { apiClient } from "@/shared/lib/api-client";
import { normalizeApiError } from "@/shared/lib/api-error";
import { useAuthStore } from "@/features/auth/store/use-auth-store";
import type {
  AddCartItemRequest,
  CartResponse,
  UpdateCartItemRequest,
} from "@/features/cart/types/cart";

type CartApiEnvelope = CartResponse | { data: CartResponse };

function unwrapCartResponse(payload: CartApiEnvelope): CartResponse {
  return "data" in payload ? payload.data : payload;
}

function assertPositiveSafeInteger(value: number, fieldName: string): void {
  if (!Number.isSafeInteger(value) || value < 1) {
    throw new TypeError(`${fieldName} must be a positive safe integer.`);
  }
}

function assertAuthenticated(): void {
  if (!useAuthStore.getState().isAuthenticated) {
    throw new Error("Authentication is required to modify the server cart.");
  }
}

export async function fetchCart(signal?: AbortSignal): Promise<CartResponse> {
  const { data } = await apiClient.get<CartApiEnvelope>("/cart", { signal });
  return unwrapCartResponse(data);
}

export async function addCartItem(
  payload: AddCartItemRequest,
): Promise<CartResponse> {
  assertAuthenticated();
  assertPositiveSafeInteger(payload.productId, "productId");
  assertPositiveSafeInteger(payload.quantity, "quantity");

  const { data } = await apiClient.post<CartApiEnvelope>(
    "/cart/items",
    payload,
  );
  return unwrapCartResponse(data);
}

export async function updateCartItem(
  cartItemId: number,
  payload: UpdateCartItemRequest,
): Promise<CartResponse> {
  assertAuthenticated();
  assertPositiveSafeInteger(cartItemId, "cartItemId");
  assertPositiveSafeInteger(payload.quantity, "quantity");

  const { data } = await apiClient.patch<CartApiEnvelope>(
    `/cart/items/${cartItemId}`,
    payload,
  );
  return unwrapCartResponse(data);
}

export async function deleteCartItem(
  cartItemId: number,
): Promise<CartResponse> {
  assertAuthenticated();
  assertPositiveSafeInteger(cartItemId, "cartItemId");

  try {
    await apiClient.delete(`/cart/items/${cartItemId}`);
  } catch (error) {
    const apiError = normalizeApiError(error);
    if (apiError.status !== 404 && apiError.code !== "NOT_FOUND") {
      throw apiError;
    }
  }

  return fetchCart();
}
