function SkeletonBlock({ className }: { className: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-full bg-gray-light-2/60 ${className}`}
    />
  );
}

export function ProductDetailsSkeleton() {
  return (
    <main className="min-h-screen bg-surface-bg" aria-busy="true">
      <section
        dir="rtl"
        className="mx-auto w-full max-w-[1280px] px-4 py-8 sm:px-6 lg:px-10"
      >
        {/* القسم العلوي: المعرض + تفاصيل المنتج والحجز */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-start lg:gap-12 xl:gap-16">
          {/* المعرض */}
          <div className="space-y-4">
            <SkeletonBlock className="h-[340px] w-full rounded-[24px] sm:h-[430px]" />
            <div className="flex items-center gap-3">
              <SkeletonBlock className="h-20 w-24 rounded-[16px]" />
              <SkeletonBlock className="h-20 w-24 rounded-[16px]" />
              <SkeletonBlock className="h-20 w-24 rounded-[16px]" />
            </div>
          </div>

          {/* التفاصيل */}
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-4">
              <SkeletonBlock className="h-8 w-2/3" />
              <SkeletonBlock className="h-7 w-24 rounded-full" />
            </div>
            <SkeletonBlock className="h-4 w-full" />
            <SkeletonBlock className="h-4 w-5/6" />

            <SkeletonBlock className="h-8 w-36" />

            {/* تاريخ الحجز */}
            <div className="flex items-center gap-6 pt-1">
              <SkeletonBlock className="h-6 w-24" />
              <SkeletonBlock className="h-12 max-w-[308px] flex-1 rounded-full" />
            </div>

            {/* العدد / المخزون */}
            <div className="flex items-center gap-6">
              <SkeletonBlock className="h-6 w-16" />
              <SkeletonBlock className="h-10 w-36 rounded-full" />
            </div>

            {/* ملاحظات */}
            <div className="space-y-2">
              <SkeletonBlock className="h-5 w-28" />
              <SkeletonBlock className="h-12 w-full rounded-full" />
            </div>

            {/* أزرار استأجر الآن وإضافة للسلة */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <SkeletonBlock className="h-12 min-w-[160px] flex-1 rounded-full" />
              <SkeletonBlock className="h-12 min-w-[160px] flex-1 rounded-full" />
            </div>
          </div>
        </div>

        {/* القسم السفلي: المراجعات + قد يناسبك */}
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-start lg:gap-16">
          {/* مراجعات العملاء */}
          <div className="space-y-4">
            <SkeletonBlock className="h-7 w-40" />
            <SkeletonBlock className="h-5 w-32" />
            <div className="flex items-center gap-3">
              <SkeletonBlock className="h-12 flex-1 rounded-full" />
              <SkeletonBlock className="h-12 w-24 rounded-full" />
            </div>
            <SkeletonBlock className="h-24 w-full rounded-2xl" />
          </div>

          {/* قد يناسبك */}
          <div className="space-y-4">
            <SkeletonBlock className="h-7 w-36" />
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2.5">
                <SkeletonBlock className="h-40 w-full rounded-[20px]" />
                <SkeletonBlock className="h-5 w-3/4" />
                <SkeletonBlock className="h-4 w-1/2" />
              </div>
              <div className="space-y-2.5">
                <SkeletonBlock className="h-40 w-full rounded-[20px]" />
                <SkeletonBlock className="h-5 w-3/4" />
                <SkeletonBlock className="h-4 w-1/2" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}