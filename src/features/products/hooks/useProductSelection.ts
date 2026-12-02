"use client";

import { useState } from "react";
import { toast } from "sonner";

import type { ProductColor } from "@/features/product/types/product.types";
import type { Product } from "@/features/products/types/products.types";
import { useCart } from "@/features/cart/hooks/use-cart";

export function useProductSelection(product?: Product) {
  const [selectedColor, setSelectedColor] = useState<ProductColor | null>(null);
  const [selectedCapacity, setSelectedCapacity] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const { addItem } = useCart();

  const handleAddToCart = async () => {
    if (!product || !Number.isSafeInteger(product.id) || product.id <= 0) {
      toast.error("تعذر تحديد المنتج لإضافته إلى السلة.");
      return;
    }

    const added = await addItem({ productId: product.id, quantity: 1 });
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
    handleAddToCart,
    handleRentNow,
  };
}
