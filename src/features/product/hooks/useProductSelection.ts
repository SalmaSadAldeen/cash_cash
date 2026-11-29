"use client";

import { useState } from "react";

import type { Product, ProductColor } from "@/features/product/types/product.types";

export function useProductSelection(product?: Product) {
  const [selectedColor, setSelectedColor] = useState<ProductColor | null>(
    product?.colors[0] ?? null,
  );
  const [selectedCapacity, setSelectedCapacity] = useState<string | null>(
    product?.kind === "single" ? null : (product?.capacities[0] ?? null),
  );
  const [notes, setNotes] = useState("");
  const [quantity, setQuantity] = useState(1);

  const handleAddToCart = () => {};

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
