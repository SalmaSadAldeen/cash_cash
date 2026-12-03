import { OrderDetailsView } from "@/features/order-details/component/OrderDetailsView";

export interface OrderDetailsContentProps {
  params: Promise<{
    id: string;
  }>;
}

export async function OrderDetailsContent({
  params,
}: OrderDetailsContentProps) {
  const { id } = await params;

  return <OrderDetailsView orderId={id} />;
}