"use client";

import { useState } from "react";

import type { ProductColor } from "@/features/product/types/product.types";

export function useProductSelection() {
  const [selectedColor, setSelectedColor] = useState<ProductColor | null>(null);
  const [selectedCapacity, setSelectedCapacity] = useState<string | null>(null);
  const [notes, setNotes] = useState("");

  const handleAddToCart = () => {};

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
