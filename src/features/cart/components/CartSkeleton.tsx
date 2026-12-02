import { CartRecommendationsSkeleton } from "./CartRecommendations";

function Skeleton({ className }: { className: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-full bg-gray-light-2/60 ${className}`}
    />
  );
}

export function CartSkeleton() {
  return (
    <div className="overflow-x-auto rounded-[24px] bg-checkout-bg">
      <div className="grid w-full min-w-[806px] grid-cols-[minmax(352px,2fr)_minmax(85px,0.9fr)_151px_minmax(130px,1.1fr)_24px] items-center gap-2 rounded-t-[24px] bg-berry px-4 py-3 text-background sm:min-w-[826px] sm:gap-3 sm:grid-cols-[minmax(356px,2fr)_minmax(85px,0.9fr)_151px_minmax(130px,1.1fr)_24px] lg:min-w-[882px] lg:grid-cols-[minmax(412px,2fr)_minmax(85px,0.9fr)_151px_minmax(130px,1.1fr)_24px]">
        {["المنتج", "السعر", "الكمية", "السعر الإجمالي", ""].map(
          (header, index) => (
            <div
              key={`${header}-${index}`}
              className="w-full whitespace-nowrap text-center font-sans text-[28px] font-light leading-[100%]"
            >
              {header}
            </div>
          ),
        )}
      </div>
      <div className="px-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="grid min-w-[774px] grid-cols-[minmax(352px,2fr)_minmax(85px,0.9fr)_151px_minmax(130px,1.1fr)_24px] items-center gap-2 py-4 sm:min-w-[794px] sm:gap-3 sm:grid-cols-[minmax(356px,2fr)_minmax(85px,0.9fr)_151px_minmax(130px,1.1fr)_24px] lg:min-w-[850px] lg:grid-cols-[minmax(412px,2fr)_minmax(85px,0.9fr)_151px_minmax(130px,1.1fr)_24px]"
          >
            <div className="flex items-center gap-2 sm:gap-3">
              <Skeleton className="h-[72px] w-[88px] rounded-[16px] lg:h-[112px] lg:w-[144px]" />
              <div className="cart-product-details">
                <Skeleton className="h-5 w-3/4" />
                <div className="flex flex-col gap-2">
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-2/3" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
              </div>
            </div>
            <Skeleton className="mx-auto h-7 w-16" />
            <Skeleton className="mx-auto h-[32px] w-[151px]" />
            <Skeleton className="mx-auto h-7 w-16" />
            <Skeleton className="h-5 w-5" />
          </div>
        ))}
      </div>
      <div className="min-w-[806px] border-t border-gray-light-1 px-4 py-4 sm:min-w-[826px] lg:min-w-[882px]">
        <div className="grid grid-cols-[minmax(352px,2fr)_minmax(85px,0.9fr)_151px_minmax(130px,1.1fr)_24px] items-center gap-2 py-2 sm:gap-3 sm:grid-cols-[minmax(356px,2fr)_minmax(85px,0.9fr)_151px_minmax(130px,1.1fr)_24px] lg:grid-cols-[minmax(412px,2fr)_minmax(85px,0.9fr)_151px_minmax(130px,1.1fr)_24px]">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton
              key={index}
              className={index === 0 ? "h-7 w-16" : "mx-auto h-7 w-16"}
            />
          ))}
        </div>
        <div className="grid grid-cols-[minmax(352px,2fr)_minmax(85px,0.9fr)_151px_minmax(130px,1.1fr)_24px] items-center gap-2 py-2 sm:gap-3 sm:grid-cols-[minmax(356px,2fr)_minmax(85px,0.9fr)_151px_minmax(130px,1.1fr)_24px] lg:grid-cols-[minmax(412px,2fr)_minmax(85px,0.9fr)_151px_minmax(130px,1.1fr)_24px]">
          <Skeleton className="h-7 w-16" />
          <Skeleton className="mx-auto h-7 w-16" />
          <span aria-hidden="true" />
          <Skeleton className="mx-auto h-7 w-16" />
          <span aria-hidden="true" />
        </div>
      </div>
      <div className="flex flex-col items-stretch gap-4 px-2 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:ps-8 sm:pe-14">
        <Skeleton className="min-h-[52px] flex-1 rounded-full sm:max-w-[744px]" />
        <Skeleton className="h-[52px] w-full rounded-full sm:w-[280px]" />
      </div>
    </div>
  );
}

export function CartPageSkeleton() {
  return (
    <div
      aria-label="جاري تحميل السلة"
      aria-busy="true"
      className="bg-checkout-bg"
    >
      <div className="flex justify-center">
        <div className="flex items-start gap-2">
          {[1, 2, 3].map((step) => (
            <div className="flex items-center gap-2" key={step}>
              <div className="flex flex-col items-center gap-2">
                <Skeleton className="h-[26px] w-[26px] rounded-full" />
                <Skeleton className="h-6 w-[84px] rounded-full" />
              </div>
              {step < 3 && <Skeleton className="mt-3 h-[2px] w-[92px] rounded-none" />}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-10">
        <CartSkeleton />
      </div>

      <CartRecommendationsSkeleton />
    </div>
  );
}