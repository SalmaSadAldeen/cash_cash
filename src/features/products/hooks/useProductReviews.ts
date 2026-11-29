"use client";

import { useState } from "react";

import type { ProductReview } from "@/features/product/types/product.types";

export function useProductReviews(initialReviews: ProductReview[] = []) {
  const [reviews, setReviews] = useState<ProductReview[]>(initialReviews);
  const [newComment, setNewComment] = useState("");

  const addComment = () => {
    const comment = newComment.trim();

    if (!comment) {
      return;
    }

    setReviews((currentReviews) => [
      ...currentReviews,
      {
        id: `review-${Date.now()}`,
        author: "مستخدم",
        rating: 5,
        comment,
      },
    ]);
    setNewComment("");
  };

  return {
    reviews,
    newComment,
    setNewComment,
    addComment,
  };
}
