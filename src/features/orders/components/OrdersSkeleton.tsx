export interface OrdersSkeletonProps {
  count?: number;
}

export function OrdersSkeleton({ count = 3 }: OrdersSkeletonProps) {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="جاري تحميل الحجوزات">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-2xl border border-[var(--color-gray-light-2)] bg-[var(--color-background)] p-5"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="h-5 w-32 rounded-full bg-[var(--color-gray-light-2)]" />
            <div className="h-6 w-20 rounded-full bg-[var(--color-surface-tint)]" />
          </div>
          <div className="mt-4 space-y-2.5">
            <div className="h-4 w-2/3 rounded bg-[var(--color-surface-bg)]" />
            <div className="h-4 w-1/2 rounded bg-[var(--color-surface-bg)]" />
          </div>
          <div className="mt-5 flex items-center justify-between border-t border-[var(--color-gray-light-2)] pt-4">
            <div className="h-5 w-28 rounded bg-[var(--color-gray-light-2)]" />
            <div className="h-9 w-24 rounded-full bg-[var(--color-surface-tint)]" />
          </div>
        </div>
      ))}
    </div>
  );
}