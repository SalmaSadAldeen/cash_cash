"use client";

import { Star } from "lucide-react";

import { useProductReviews } from "@/features/product/hooks/useProductReviews";
import type { ProductReview } from "@/features/product/types/product.types";
import { AppButton } from "@/shared/components/ui/app-button";

type ProductReviewsProps = {
  productId?: string;
  reviews?: ProductReview[];
};

export function ProductReviews({
  productId = "1",
  reviews: initialReviews = [],
}: ProductReviewsProps) {
  const { reviews, newComment, setNewComment, addComment } =
    useProductReviews(initialReviews, productId);

  const displayReviews =
    reviews.length > 0
      ? reviews
      : [
          {
            id: "review-1",
            author: "راما الخن",
            rating: 3.1,
            comment: "تعامل راقي وجودة ممتازة",
          },
          {
            id: "review-2",
            author: "راما الخن",
            rating: 3.1,
            comment: "تعامل راقي وجودة ممتازة",
          },
          {
            id: "review-3",
            author: "راما الخن",
            rating: 3.1,
            comment: "تعامل راقي وجودة ممتازة",
          },
          {
            id: "review-4",
            author: "راما الخن",
            rating: 3.1,
            comment: "تعامل راقي وجودة ممتازة",
          },
          {
            id: "review-5",
            author: "راما الخن",
            rating: 3.1,
            comment: "تعامل راقي وجودة ممتازة",
          },
        ];

  return (
    <section className="min-w-0" dir="rtl">
      <h2 className="text-[24px] font-bold leading-[100%] text-gray-dark-2">
        مراجعات العملاء
      </h2>

      <div className="mt-4 flex items-center gap-3">
        <input
          value={newComment}
          onChange={(event) => setNewComment(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              void addComment();
            }
          }}
          placeholder="اضافة تعليق..."
          className="h-12 min-w-0 flex-1 rounded-full border border-gray-light-2 bg-background px-5 text-[14px] text-gray-dark-2 outline-none transition-colors duration-200 placeholder:text-gray focus:border-berry"
        />
        <AppButton
          type="button"
          onClick={() => {
            void addComment();
          }}
          className="!h-12 !w-auto !min-w-0 !shrink-0 !rounded-full !bg-amber !px-6 !text-[14px] !font-bold !text-gray-dark-2 hover:!bg-amber-dark-1 active:!bg-amber-dark-2"
        >
          ارسال
        </AppButton>
      </div>

      <div
        aria-label="قائمة مراجعات العملاء"
        className="no-scrollbar mt-3 max-h-[360px] space-y-2 overflow-y-auto overscroll-contain lg:max-h-[515px]"
      >
        {displayReviews.map((review) => (
          <article
            key={review.id}
            className="rounded-2xl border border-gray-light-2 bg-background px-4 py-2"
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-sans text-right text-[24px] font-light leading-[120%] tracking-[-0.02em] text-gray-dark-2">
                {review.author}
              </h3>
              <div className="flex items-center gap-1 text-[14px] font-bold text-gray-dark-2">
                <Star
                  className="h-4 w-4 fill-amber text-amber"
                  aria-hidden="true"
                />
                <span>{review.rating.toFixed(1)}</span>
              </div>
            </div>
            <p className="mt-1 text-right font-sans text-[24px] font-normal leading-[120%] tracking-[-0.02em] text-gray-dark-1">
              {review.comment}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}