"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  createProductReview,
  fetchProductReviews,
} from "@/features/product/api/product.api";
import type { ProductReviewsResult } from "@/features/product/types/product.types";
import { getErrorMessage } from "@/shared/lib/api-error";

export function useProductReviews(
  productId: string,
  initialData?: ProductReviewsResult
) {
  const queryClient = useQueryClient();
  const [newComment, setNewComment] = useState("");
  const [rating, setRating] = useState<number | null>(null);
  const queryKey = ["product-reviews", productId] as const;

  const reviewsQuery = useQuery({
    queryKey,
    queryFn: ({ signal }) => fetchProductReviews(productId, signal),
    ...(initialData ? { initialData } : {}),
    retry: false,
  });

  const addReviewMutation = useMutation({
    mutationFn: (payload: { rating: number; comment: string }) =>
      createProductReview(productId, payload),
    onSuccess: (createdReview) => {
      queryClient.setQueryData<ProductReviewsResult>(queryKey, (current) => ({
        averageRating: current?.averageRating,
        reviews: [...(current?.reviews ?? []), createdReview],
      }));
      setNewComment("");
      setRating(null);
      void queryClient.invalidateQueries({ queryKey });
    },
  });

  const addComment = async () => {
    const comment = newComment.trim();
    if (!comment || rating === null || addReviewMutation.isPending) return;

    try {
      await addReviewMutation.mutateAsync({ rating, comment });
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return {
    reviews: reviewsQuery.data?.reviews ?? [],
    averageRating: reviewsQuery.data?.averageRating,
    isLoading: reviewsQuery.isPending,
    hasLoadError: reviewsQuery.isError,
    newComment,
    setNewComment,
    rating,
    setRating,
    addComment,
    isSubmitting: addReviewMutation.isPending,
  };
}
