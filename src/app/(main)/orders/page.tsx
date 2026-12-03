"use client";

import { useRouter } from "next/navigation";
import { OrdersList } from "@/features/orders/components/OrdersList";
import { OrdersTabs } from "@/features/orders/components/OrdersTabs";
import { useOrders } from "@/features/orders/hooks/use-orders";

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
  } = useOrders("current");

  const handleSelectOrder = (orderId: number) => {
    router.push(`/orders/${orderId}`);
  };

  return (
    <main className="relative overflow-hidden bg-[#F6EBE5]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[url('/images/checkout-bg.png')] bg-cover bg-center bg-no-repeat opacity-90"
      />

      <div className="relative z-10 flex w-full flex-col gap-[10px] px-4 pt-[20px] pb-[120px] sm:px-8 lg:px-[60px]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold text-[var(--color-gray-dark-2)]">
            حجوزاتي
          </h1>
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
        </div>
      </div>
    </main>
  );
}