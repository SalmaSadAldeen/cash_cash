"use client";

export function OrderDetailsSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="جاري تحميل تفاصيل الحجز"
      className="mx-auto w-full max-w-6xl animate-pulse space-y-6 px-4 py-6"
    >
      <div className="h-7 w-40 rounded-lg bg-[var(--color-gray-light-2)]" />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="h-5 w-32 rounded bg-[var(--color-gray-light-2)]" />
          {Array.from({ length: 2 }).map((_, index) => (
            <div
              key={index}
              className="flex gap-4 rounded-2xl border border-[var(--color-gray-light-2)] bg-[var(--color-background)] p-4"
            >
              <div className="h-24 w-24 shrink-0 rounded-xl bg-[var(--color-gray-light-2)]" />
              <div className="flex-1 space-y-2.5">
                <div className="h-4 w-1/2 rounded bg-[var(--color-gray-light-2)]" />
                <div className="h-4 w-1/3 rounded bg-[var(--color-surface-bg)]" />
                <div className="h-3 w-1/4 rounded bg-[var(--color-surface-bg)]" />
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-5">
          <div className="space-y-4 rounded-2xl border border-[var(--color-gray-light-2)] bg-[var(--color-background)] p-5">
            <div className="h-6 w-36 rounded bg-[var(--color-gray-light-2)]" />
            <div className="h-4 w-full rounded bg-[var(--color-surface-bg)]" />
            <div className="h-4 w-4/5 rounded bg-[var(--color-surface-bg)]" />
            <div className="h-4 w-3/5 rounded bg-[var(--color-surface-bg)]" />
            <div className="h-10 w-full rounded-xl bg-[var(--color-surface-tint)]" />
          </div>
        </div>
      </div>
    </div>
  );
}