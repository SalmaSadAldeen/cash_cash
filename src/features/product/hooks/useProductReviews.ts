"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createProductReview,
  fetchProductReviews,
} from "@/features/product/api/product.api";
import type { ProductReview } from "@/features/product/types/product.types";

export function useProductReviews(
  initialReviews: ProductReview[] = [],
  productId = "1",
) {
  const queryClient = useQueryClient();
  const [newComment, setNewComment] = useState("");
  const queryKey = ["product-reviews", productId] as const;

  const reviewsQuery = useQuery({
    queryKey,
    initialData: initialReviews,
    retry: false,
    queryFn: ({ signal }) =>
      fetchProductReviews(productId, initialReviews, signal),
  });

  const addReviewMutation = useMutation({
    mutationFn: (comment: string) =>
      createProductReview(productId, {
        rating: 5,
        comment,
      }),
    onSuccess: (createdReview) => {
      queryClient.setQueryData<ProductReview[]>(queryKey, (current = []) => [
        ...current,
        createdReview,
      ]);
      setNewComment("");
    },
  });

  const addComment = async () => {
    const comment = newComment.trim();
    if (!comment || addReviewMutation.isPending) return;

    try {
      await addReviewMutation.mutateAsync(comment);
    } catch {
      queryClient.setQueryData<ProductReview[]>(queryKey, (current = []) => [
        ...current,
        {
          id: `review-${Date.now()}`,
          author: "مستخدم",
          rating: 5,
          comment,
        },
      ]);
      setNewComment("");
    }
  };

  return {
    reviews: reviewsQuery.data ?? initialReviews,
    newComment,
    setNewComment,
    addComment,
    isSubmitting: addReviewMutation.isPending,
  };
}