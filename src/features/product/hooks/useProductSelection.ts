"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getErrorMessage } from "@/shared/lib/api-error";
import type {
  Product,
  ProductColor,
} from "@/features/product/types/product.types";
import { useCart } from "@/features/cart/hooks/use-cart";

export const DIRECT_CHECKOUT_STORAGE_KEY = "kashkash_direct_checkout";

export interface DirectCheckoutPayload {
  productId: number;
  name: string;
  imageUrl?: string;
  unitPrice: number | string;
  currency?: string;
  quantity: number;
  deliveryDate?: string;
  notes?: string;
  colorName?: string;
  capacity?: string;
  productType?: "READY_MADE_PACKAGE" | "INDIVIDUAL_ITEMS" | null;
}

export interface RentNowOptions {
  deliveryDate?: string;
  notes?: string;
}

export function useProductSelection(product?: Product) {
  const router = useRouter();
  const [selectedColor, setSelectedColor] = useState<ProductColor | null>(
    product?.colors[0] ?? null
  );
  const [selectedCapacity, setSelectedCapacity] = useState<string | null>(
    product?.kind === "single" ? null : (product?.capacities[0] ?? null)
  );
  const [notes, setNotes] = useState("");
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCart();

  const maxStock =
    product?.stock !== undefined && product.stock > 0 ? product.stock : 1;

  const setSafeQuantity = (nextQty: number) => {
    const clamped = Math.max(1, Math.min(nextQty, maxStock));
    setQuantity(clamped);
  };

  const handleAddToCart = async () => {
    const productId = Number(product?.id);
    if (!product || !Number.isSafeInteger(productId) || productId <= 0) {
      toast.error("تعذر تحديد المنتج لإضافته إلى السلة.");
      return;
    }

    if (product.stock === 0 || product.isActive === false) {
      toast.error("المنتج غير متوفر حالياً.");
      return;
    }

    const productTitle =
      product.title ||
      (product as Product & { name?: string }).name ||
      "منتج";
    const imageUrl =
      product.imageUrl ?? product.cardImage ?? product.images?.[0] ?? undefined;
    const unitPrice = product.priceRaw ?? product.price;

    try {
      const added = await addItem({
        productId,
        quantity,
        name: productTitle,
        imageUrl,
        unitPrice,
      });
      if (added) {
        toast.success("تمت إضافة المنتج إلى السلة.");
      } else {
        toast.error("تعذر إضافة المنتج إلى السلة.");
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleRentNow = (options?: RentNowOptions) => {
    const productId = Number(product?.id);
    if (!product || !Number.isSafeInteger(productId) || productId <= 0) {
      toast.error("تعذر تحديد المنتج لإتمام الحجز.");
      return;
    }

    if (product.stock === 0 || product.isActive === false) {
      toast.error("المنتج غير متوفر حالياً.");
      return;
    }

    const productTitle =
      product.title ||
      (product as Product & { name?: string }).name ||
      "منتج";

    const payload: DirectCheckoutPayload = {
      productId,
      name: productTitle,
      imageUrl:
        product.imageUrl ?? product.cardImage ?? product.images?.[0] ?? undefined,
      unitPrice: product.priceRaw ?? product.price,
      currency: product.currency,
      quantity,
      deliveryDate: options?.deliveryDate?.trim() || undefined,
      notes: (options?.notes ?? notes).trim() || undefined,
      colorName: selectedColor?.name,
      capacity: selectedCapacity ?? undefined,
      productType:
        (
          product as Product & {
            productType?: "READY_MADE_PACKAGE" | "INDIVIDUAL_ITEMS" | null;
          }
        ).productType ??
        (product.kind === "package"
          ? "READY_MADE_PACKAGE"
          : product.kind === "single"
            ? "INDIVIDUAL_ITEMS"
            : null),
    };

    if (typeof window !== "undefined") {
      try {
        window.sessionStorage.setItem(
          DIRECT_CHECKOUT_STORAGE_KEY,
          JSON.stringify(payload)
        );
      } catch {
        // Fallback if sessionStorage is unavailable
      }
    }

    router.push("/checkout?mode=direct");
  };

  return {
    selectedColor,
    selectedCapacity,
    notes,
    setSelectedColor,
    setSelectedCapacity,
    setNotes,
    quantity,
    setQuantity: setSafeQuantity,
    maxStock,
    handleAddToCart,
    handleRentNow,
  };
}