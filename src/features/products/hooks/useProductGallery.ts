"use client";

import { useState } from "react";

export function useProductGallery(images: string[]) {
  const [activeIndex, setActiveIndex] = useState(0);

  const activeImage = images[activeIndex] ?? images[0] ?? "";

  const selectImage = (index: number) => {
    if (index >= 0 && index < images.length) {
      setActiveIndex(index);
    }
  };

  return { activeIndex, activeImage, selectImage };
}
