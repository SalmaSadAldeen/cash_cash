"use client";

import { useState } from "react";
import { toast } from "sonner";
import { getErrorMessage } from "@/shared/lib/api-error";
import type { Product, ProductColor } from "@/features/product/types/product.types";
import { useCart } from "@/features/cart/hooks/use-cart";

export function useProductSelection(product?: Product) {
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

    const name = product.title || product.name;
    const imageUrl =
      product.imageUrl ?? product.cardImage ?? product.images?.[0] ?? undefined;
    const unitPrice = product.priceRaw ?? product.price;

    try {
      const added = await addItem({
        productId,
        quantity,
        name,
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

  const handleRentNow = () => {};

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