"use client";

import { create } from "zustand";
import type { CartResponse } from "@/features/cart/types/cart";

export interface GuestCartLine {
  productId: number;
  quantity: number;
  name?: string;
  imageUrl?: string;
  unitPrice?: number | string;
}

export interface AddGuestCartItemInput {
  productId: number;
  quantity: number;
  name?: string;
  imageUrl?: string;
  unitPrice?: number | string;
}

export type CartMode = "guest" | "server" | null;

interface CartState {
  mode: CartMode;
  serverCart: CartResponse | null;
  guestItems: GuestCartLine[];
  isLoading: boolean;
  error: string | null;
  setMode: (mode: CartMode) => void;
  setServerCart: (cart: CartResponse | null) => void;
  setGuestItems: (items: GuestCartLine[]) => void;
  addGuestItem: (item: AddGuestCartItemInput) => void;
  updateGuestQuantity: (productId: number, quantity: number) => void;
  removeGuestItem: (productId: number) => void;
  clearCart: () => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
}

function isPositiveSafeInteger(value: number): boolean {
  return Number.isSafeInteger(value) && value > 0;
}

export const useCartStore = create<CartState>((set) => ({
  mode: null,
  serverCart: null,
  guestItems: [],
  isLoading: true,
  error: null,

  setMode: (mode) =>
    set((state) =>
      state.mode === mode
        ? state
        : {
            mode,
            error: null,
          },
    ),
  setServerCart: (serverCart) => set({ serverCart }),
  setGuestItems: (guestItems) => set({ guestItems }),

  addGuestItem: ({ productId, quantity, name, imageUrl, unitPrice }) => {
    if (
      !isPositiveSafeInteger(productId) ||
      !isPositiveSafeInteger(quantity)
    ) {
      set({ error: "Product and quantity must be positive integers." });
      return;
    }

    set((state) => {
      const current = state.guestItems.find(
        (item) => item.productId === productId,
      );
      const nextQuantity = (current?.quantity ?? 0) + quantity;

      if (!Number.isSafeInteger(nextQuantity)) {
        return { error: "The requested quantity is too large." };
      }

      const nextLine: GuestCartLine = {
        productId,
        quantity: nextQuantity,
        name: name ?? current?.name,
        imageUrl: imageUrl ?? current?.imageUrl,
        unitPrice: unitPrice ?? current?.unitPrice,
      };

      return {
        guestItems: current
          ? state.guestItems.map((item) =>
              item.productId === productId ? nextLine : item,
            )
          : [...state.guestItems, nextLine],
        error: null,
      };
    });
  },

  updateGuestQuantity: (productId, quantity) => {
    if (!isPositiveSafeInteger(productId) || !Number.isInteger(quantity)) {
      set({ error: "Product and quantity must be integers." });
      return;
    }
    if (quantity > 0 && !Number.isSafeInteger(quantity)) {
      set({ error: "The requested quantity is too large." });
      return;
    }

    set((state) => ({
      guestItems:
        quantity <= 0
          ? state.guestItems.filter((item) => item.productId !== productId)
          : state.guestItems.map((item) =>
              item.productId === productId ? { ...item, quantity } : item,
            ),
      error: null,
    }));
  },

  removeGuestItem: (productId) =>
    set((state) => ({
      guestItems: state.guestItems.filter(
        (item) => item.productId !== productId,
      ),
      error: null,
    })),

  clearCart: () =>
    set({
      mode: null,
      serverCart: null,
      guestItems: [],
      isLoading: false,
      error: null,
    }),

  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
}));