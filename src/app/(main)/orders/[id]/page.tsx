import { Suspense } from "react";
import { OrderDetailsContent } from "./OrderDetailsContent";

export interface OrderDetailsPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function OrderDetailsPage({
  params,
}: OrderDetailsPageProps) {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-center text-sm text-gray-dark-2">
          جارٍ تحميل تفاصيل الحجز...
        </div>
      }
    >
      <OrderDetailsContent params={params} />
    </Suspense>
  );
}