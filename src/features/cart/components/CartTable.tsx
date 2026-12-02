"use client";

import { AppButton } from "@/shared/components/ui/app-button";
import { useCart } from "@/features/cart/hooks/use-cart";
import { CartItemRow } from "./CartItemRow";
import { CartSkeleton } from "./CartSkeleton";

export interface CartTableProps {
  isLoading?: boolean;
}

export function CartTable({
  isLoading = false,
}: CartTableProps) {
  const {
    items,
    totalQuantity,
    totalAmount,
    error,
    isInitialLoading,
    updateQuantity,
    removeItem,
  } = useCart();

  if (isLoading || isInitialLoading) {
    return <CartSkeleton />;
  }

  return (
    <section className="w-full rounded-[24px] bg-background pb-6">
      <div className="overflow-x-auto">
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
          {items.map((item) => (
            <CartItemRow
              key={
                item.type === "server"
                  ? `server-${item.item.id}`
                  : `guest-${item.productId}`
              }
              item={item}
              onQuantityChange={updateQuantity}
              onRemove={removeItem}
            />
          ))}
          {items.length === 0 && (
            <p className="py-10 text-center font-sans text-[20px] text-gray">
              سلتك فارغة
            </p>
          )}
          {error && (
            <p role="alert" className="py-3 text-center text-danger">
              {error}
            </p>
          )}
        </div>
      </div>

      {items.length > 0 && (
        <div className="overflow-x-auto border-t border-gray-light-1">
          <div className="min-w-[806px] px-4 sm:min-w-[826px] lg:min-w-[882px]">
            <div className="grid grid-cols-[minmax(352px,2fr)_minmax(85px,0.9fr)_151px_minmax(130px,1.1fr)_24px] items-center gap-2 py-4 sm:gap-3 sm:grid-cols-[minmax(356px,2fr)_minmax(85px,0.9fr)_151px_minmax(130px,1.1fr)_24px] lg:grid-cols-[minmax(412px,2fr)_minmax(85px,0.9fr)_151px_minmax(130px,1.1fr)_24px]">
              <p className="text-right font-sans text-[28px] font-light leading-[100%] text-gray-dark-1">
                الإجمالي
              </p>
              <p className="text-center font-sans text-[28px] font-light leading-[100%] text-gray-dark-1">
                {totalAmount ?? "—"}
              </p>
              <p className="text-center font-sans text-[28px] font-light leading-[100%] text-gray-dark-1">
                {totalQuantity}
              </p>
              <p className="text-center font-sans text-[28px] font-light leading-[100%] text-gray-dark-1">
                {totalAmount ?? "—"}
              </p>
              <span aria-hidden="true" />
            </div>
          </div>
        </div>
      )}

      {items.length > 0 && (
        <div className="flex flex-col items-stretch gap-4 px-2 sm:flex-row sm:items-center sm:justify-end sm:gap-8 sm:ps-8 sm:pe-14">
          <AppButton
            type="button"
            className="!h-[52px] !w-full !px-5 !text-[17px] !font-bold sm:!w-[280px]"
          >
            استأجر الآن
          </AppButton>
        </div>
      )}
    </section>
  );
}