"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/features/auth/hooks/use-auth";

const GUEST_CART_STORAGE_KEY = "kashe:guest-cart:v1";
const GUEST_CART_CHANGE_EVENT = "kashe:guest-cart:change";

export interface GuestCartItem {
  productId: number;
  quantity: number;
  name?: string;
  imageUrl?: string;
  unitPrice?: number | string;
}

export interface AddGuestCartStorageInput {
  productId: number;
  quantity: number;
  name?: string;
  imageUrl?: string;
  unitPrice?: number | string;
}

export function readGuestCartItems(): GuestCartItem[] {
  return loadGuestCart();
}

interface StoredGuestCart {
  version: 1;
  items: GuestCartItem[];
  updatedAt: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isPositiveSafeInteger(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value > 0
  );
}

function normalizeItems(value: unknown): GuestCartItem[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((item) => {
    if (
      !isRecord(item) ||
      !isPositiveSafeInteger(item.productId) ||
      !isPositiveSafeInteger(item.quantity)
    ) {
      return [];
    }

    const normalized: GuestCartItem = {
      productId: item.productId,
      quantity: item.quantity,
    };

    if (typeof item.name === "string" && item.name.trim()) {
      normalized.name = item.name;
    }
    if (typeof item.imageUrl === "string" && item.imageUrl.trim()) {
      normalized.imageUrl = item.imageUrl;
    }
    if (
      (typeof item.unitPrice === "number" && Number.isFinite(item.unitPrice)) ||
      (typeof item.unitPrice === "string" && item.unitPrice.trim())
    ) {
      normalized.unitPrice = item.unitPrice;
    }

    return [normalized];
  });
}

function notifyGuestCartChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(GUEST_CART_CHANGE_EVENT));
  }
}

function loadGuestCart(): GuestCartItem[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(GUEST_CART_STORAGE_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (
      !isRecord(parsed) ||
      parsed.version !== 1 ||
      !Array.isArray(parsed.items)
    ) {
      return [];
    }

    return normalizeItems(parsed.items);
  } catch {
    return [];
  }
}

function saveGuestCart(items: GuestCartItem[]) {
  if (typeof window === "undefined") return;

  const storedCart: StoredGuestCart = {
    version: 1,
    items: normalizeItems(items),
    updatedAt: new Date().toISOString(),
  };

  try {
    window.localStorage.setItem(
      GUEST_CART_STORAGE_KEY,
      JSON.stringify(storedCart),
    );
    notifyGuestCartChange();
  } catch {
    // Keep the in-memory cart available when browser storage is unavailable.
  }
}

function removeStoredGuestCart() {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.removeItem(GUEST_CART_STORAGE_KEY);
    notifyGuestCartChange();
  } catch {
    // Keep the in-memory cart available when browser storage is unavailable.
  }
}

export function useGuestCart() {
  const [items, setItems] = useState<GuestCartItem[]>([]);
  const [isReady, setIsReady] = useState(false);
  const itemsRef = useRef(items);
  const isReadyRef = useRef(false);
  const { hasHydrated, isAuthenticated } = useAuth();

  useEffect(() => {
    const syncFromStorage = () => {
      const storedItems = loadGuestCart();
      itemsRef.current = storedItems;
      isReadyRef.current = true;
      setItems(storedItems);
      setIsReady(true);
    };

    syncFromStorage();

    const handleStorage = (event: StorageEvent) => {
      if (event.key === GUEST_CART_STORAGE_KEY || event.key === null) {
        syncFromStorage();
      }
    };

    window.addEventListener(GUEST_CART_CHANGE_EVENT, syncFromStorage);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener(GUEST_CART_CHANGE_EVENT, syncFromStorage);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const updateItems = useCallback(
    (update: (current: GuestCartItem[]) => GuestCartItem[]) => {
      if (!isReadyRef.current) {
        const storedItems = loadGuestCart();
        itemsRef.current = storedItems;
        isReadyRef.current = true;
        setIsReady(true);
      }

      const nextItems = normalizeItems(update(itemsRef.current));
      itemsRef.current = nextItems;
      setItems(nextItems);
      saveGuestCart(nextItems);
    },
    [],
  );

  const addItem = useCallback(
    ({
      productId,
      quantity,
      name,
      imageUrl,
      unitPrice,
    }: AddGuestCartStorageInput) => {
      if (
        !isPositiveSafeInteger(productId) ||
        !isPositiveSafeInteger(quantity)
      ) {
        return;
      }

      updateItems((current) => {
        const existingItem = current.find(
          (item) => item.productId === productId,
        );

        if (!existingItem) {
          return [...current, { productId, quantity, name, imageUrl, unitPrice }];
        }

        const nextQuantity = existingItem.quantity + quantity;
        if (!Number.isSafeInteger(nextQuantity)) return current;

        return current.map((item) =>
          item.productId === productId
            ? {
                productId,
                quantity: nextQuantity,
                name: name ?? existingItem.name,
                imageUrl: imageUrl ?? existingItem.imageUrl,
                unitPrice: unitPrice ?? existingItem.unitPrice,
              }
            : item,
        );
      });
    },
    [updateItems],
  );

  const updateQuantity = useCallback(
    (productId: number, quantity: number) => {
      if (!isPositiveSafeInteger(productId)) return;

      if (quantity > 0 && !Number.isSafeInteger(quantity)) return;
      if (!Number.isInteger(quantity)) return;

      updateItems((current) =>
        quantity <= 0
          ? current.filter((item) => item.productId !== productId)
          : current.map((item) =>
              item.productId === productId ? { ...item, quantity } : item,
            ),
      );
    },
    [updateItems],
  );

  const removeItem = useCallback(
    (productId: number) => {
      if (!isPositiveSafeInteger(productId)) return;
      updateItems((current) =>
        current.filter((item) => item.productId !== productId),
      );
    },
    [updateItems],
  );

  const clearCart = useCallback(() => {
    itemsRef.current = [];
    isReadyRef.current = true;
    setItems([]);
    setIsReady(true);
    removeStoredGuestCart();
  }, []);

  const totalQuantity = items.reduce((total, item) => total + item.quantity, 0);

  return {
    items,
    totalQuantity,
    isReady,
    isAuthReady: hasHydrated,
    isAuthenticated,
    isGuest: hasHydrated && !isAuthenticated,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
  };
}