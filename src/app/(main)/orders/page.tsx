"use client";

import { useRouter } from "next/navigation";
import { OrdersList } from "@/features/orders/components/OrdersList";
import { OrdersTabs } from "@/features/orders/components/OrdersTabs";
import { useOrders } from "@/features/orders/hooks/use-orders";
import { Pagination } from "@/shared/components/ui/Pagination";

export default function OrdersPage() {
  const router = useRouter();
  const {
    filteredOrders,
    activeTab,
    setActiveTab,
    counts,
    isLoading,
    isCancellingId,
    error,
    refetch,
    page,
    totalPages,
    totalOrdersCount,
    setPage,
  } = useOrders("current");

  const handleSelectOrder = (orderId: number) => {
    router.push(`/orders/${orderId}`);
  };

  return (
    <main className="relative overflow-hidden bg-[#F6EBE5]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[url('/images/checkout-bg.png')] bg-cover bg-center bg-no-repeat opacity-10"
      />

      <div className="relative z-10 flex w-full flex-col gap-[10px] px-4 pt-[20px] pb-12 text-right font-sans sm:px-8 lg:px-14">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">

        </div>

        <OrdersTabs
          activeTab={activeTab}
          counts={counts}
          onChange={setActiveTab}
        />

        <div className="mt-4">
          <OrdersList
            orders={filteredOrders}
            activeTab={activeTab}
            isLoading={isLoading}
            isCancellingId={isCancellingId}
            error={error}
            onSelectOrder={handleSelectOrder}
            onRetry={() => {
              void refetch();
            }}
          />

          {totalPages > 1 ? (
            <Pagination
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          ) : null}
        </div>
      </div>
    </main>
  );
}
