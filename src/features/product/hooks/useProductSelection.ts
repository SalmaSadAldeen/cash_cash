"use client";

import { useState } from "react";
import { toast } from "sonner";

import type { Product, ProductColor } from "@/features/product/types/product.types";
import { useCart } from "@/features/cart/hooks/use-cart";

export function useProductSelection(product?: Product) {
  const [selectedColor, setSelectedColor] = useState<ProductColor | null>(
    product?.colors[0] ?? null,
  );
  const [selectedCapacity, setSelectedCapacity] = useState<string | null>(
    product?.kind === "single" ? null : (product?.capacities[0] ?? null),
  );
  const [notes, setNotes] = useState("");
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCart();

  const handleAddToCart = async () => {
    const productId = Number(product?.id);
    if (!product || !Number.isSafeInteger(productId) || productId <= 0) {
      toast.error("تعذر تحديد المنتج لإضافته إلى السلة.");
      return;
    }

    const added = await addItem({ productId, quantity });
    if (added) {
      toast.success("تمت إضافة المنتج إلى السلة.");
    } else {
      toast.error("تعذر إضافة المنتج إلى السلة. تحقق من توفره وحاول مجدداً.");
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
    setQuantity,
    handleAddToCart,
    handleRentNow,
  };
}
