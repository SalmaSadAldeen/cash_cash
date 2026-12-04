"use client";

import { Star } from "lucide-react";

import { useProductReviews } from "@/features/product/hooks/useProductReviews";
import type { ProductReviewsResult } from "@/features/product/types/product.types";
import { AppButton } from "@/shared/components/ui/app-button";

type ProductReviewsProps = {
  productId: string;
  initialData?: ProductReviewsResult;
};

export function ProductReviews({
  productId,
  initialData,
}: ProductReviewsProps) {
  const {
    reviews,
    averageRating,
    isLoading,
    hasLoadError,
    newComment,
    setNewComment,
    rating,
    setRating,
    addComment,
    isSubmitting,
  } = useProductReviews(productId, initialData);

  return (
    <section className="min-w-0" dir="rtl">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[24px] font-bold leading-[100%] text-gray-dark-2">
          مراجعات العملاء
        </h2>
        {typeof averageRating === "number" ? (
          <div className="flex items-center gap-1 text-[16px] font-bold text-gray-dark-2">
            <Star
              className="h-4 w-4 fill-amber text-amber"
              aria-hidden="true"
            />
            <span>{averageRating.toFixed(1)}</span>
          </div>
        ) : null}
      </div>

      <div
        role="group"
        aria-label="تقييم المراجعة"
        className="mt-4 flex items-center gap-1"
      >
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            aria-label={`تقييم ${value} من 5`}
            aria-pressed={rating === value}
            disabled={isSubmitting}
            onClick={() => setRating(value)}
            className="rounded p-1 disabled:opacity-50"
          >
            <Star
              className={`h-5 w-5 ${
                rating !== null && value <= rating
                  ? "fill-amber text-amber"
                  : "text-gray-light-2"
              }`}
              aria-hidden="true"
            />
          </button>
        ))}
      </div>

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
          className="h-12 min-w-0 flex-1 rounded-full border border-gray-light-2 bg-background px-5 text-[14px] text-gray-dark-2 outline-none transition-colors duration-200 placeholder:text-gray focus:border-berry-light-2"
        />
        <AppButton
          type="button"
          disabled={isSubmitting || rating === null || !newComment.trim()}
          onClick={() => {
            void addComment();
          }}
          className="!h-12 !w-auto !min-w-0 !shrink-0 !rounded-full !bg-amber !px-6 !text-[14px] !font-bold !text-gray-dark-2 hover:!bg-amber-dark-1 active:!bg-amber-dark-2"
        >
          {isSubmitting ? "جاري الإرسال..." : "ارسال"}
        </AppButton>
      </div>

      <div
        aria-label="قائمة مراجعات العملاء"
        className="no-scrollbar mt-3 max-h-[360px] space-y-2 overflow-y-auto overscroll-contain lg:max-h-[515px]"
      >
        {hasLoadError ? (
          <p className="py-2 text-center text-[14px] text-red-600">
            تعذر تحديث المراجعات من الخادم.
          </p>
        ) : null}
        {isLoading ? (
          <p className="py-4 text-center text-[16px] text-gray-dark-1">
            جاري تحميل المراجعات...
          </p>
        ) : reviews.length === 0 ? (
          <p className="py-4 text-center text-[16px] text-gray-dark-1">
            لا توجد مراجعات بعد لهذا المنتج.
          </p>
        ) : (
          reviews.map((review) => (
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
          ))
        )}
      </div>
    </section>
  );
}