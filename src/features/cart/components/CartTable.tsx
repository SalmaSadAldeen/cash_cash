"use client";

import { useRouter } from "next/navigation";
import { AppButton } from "@/shared/components/ui/app-button";
import { useCart } from "@/features/cart/hooks/use-cart";
import { CartItemRow } from "./CartItemRow";
import { CartSkeleton } from "./CartSkeleton";

export interface CartTableProps {
  isLoading?: boolean;
}

const GRID_COLS =
  "grid-cols-[minmax(0,1.65fr)_minmax(0,0.8fr)_minmax(0,1.1fr)_minmax(0,0.9fr)_20px] sm:grid-cols-[minmax(0,2fr)_minmax(0,0.85fr)_minmax(0,1.15fr)_minmax(0,0.95fr)_24px] lg:grid-cols-[minmax(412px,2fr)_minmax(85px,0.9fr)_151px_minmax(130px,1.1fr)_24px]";

function formatAmount(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

export function CartTable({ isLoading = false }: CartTableProps) {
  const router = useRouter();
  const {
    items,
    totalQuantity,
    unitPricesSum,
    itemsSubtotalSum,
    firstPaymentUnderPrice,
    firstPaymentUnderTotal,
    error,
    isInitialLoading,
    updateQuantity,
    removeItem,
  } = useCart();

  if (isLoading || isInitialLoading) {
    return <CartSkeleton />;
  }

  const handleProceedToCheckout = () => {
    if (!Array.isArray(items) || items.length === 0) return;
    router.push("/checkout");
  };

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 py-8 sm:px-6 lg:px-10">
      <section className="w-full max-w-full overflow-hidden rounded-[24px] bg-background pb-6">
        {items.length === 0 ? (
          <div className="flex flex-col items-center px-4 py-12 text-center">
            <p className="font-sans text-[20px] text-gray">سلتك فارغة</p>
            <AppButton
              type="button"
              onClick={() => router.push("/products")}
              className="mt-4 !w-fit min-w-[140px] px-5 text-[16px]"
            >
              تصفح المنتجات
            </AppButton>
            {error && (
              <p role="alert" className="mt-3 text-center text-danger">
                {error}
              </p>
            )}
          </div>
        ) : (
          <>
            <div className="w-full min-w-0">
              <div
                className={`grid w-full min-w-0 ${GRID_COLS} items-center gap-1 rounded-t-[24px] bg-berry px-2 py-3 text-background sm:gap-3 sm:px-4`}
              >
                {["المنتج", "السعر", "الكمية", "إجمالي", ""].map(
                  (header, index) => (
                    <div
                      key={`${header}-${index}`}
                      className={`min-w-0 truncate ${
                        index === 0 ? "text-right" : "text-center"
                      } font-sans text-[11px] font-medium leading-tight sm:text-[20px] sm:font-light lg:text-[28px] lg:leading-[100%]`}
                    >
                      {header === "إجمالي" ? (
                        <>
                          <span className="sm:hidden">إجمالي</span>
                          <span className="hidden sm:inline">السعر الإجمالي</span>
                        </>
                      ) : (
                        header
                      )}
                    </div>
                  )
                )}
              </div>

              <div className="w-full min-w-0">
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
                {error && (
                  <p role="alert" className="px-4 py-3 text-center text-danger">
                    {error}
                  </p>
                )}
              </div>
            </div>

            <div className="w-full min-w-0 border-t border-gray-light-1">
              <div className="w-full min-w-0 px-2 sm:px-4">
                {/* سطر السعر: العمود الأول (السهم الأول) = مجموع أسعار القطع، العمود الثاني = الكمية، العمود الثالث (السهم الثاني) = مجموع القطع مع الكمية */}
                <div
                  className={`grid min-w-0 ${GRID_COLS} items-center gap-1 py-3.5 sm:gap-3 sm:py-4`}
                >
                  <p className="min-w-0 truncate text-right font-sans text-[12px] font-medium text-gray-dark-1 sm:text-[20px] sm:font-light lg:text-[26px] lg:leading-[100%]">
                    السعر
                  </p>
                  <p className="min-w-0 truncate text-center font-sans text-[11px] font-light text-gray-dark-1 sm:text-[20px] lg:text-[26px] lg:leading-[100%]">
                    {formatAmount(unitPricesSum)}
                  </p>
                  <p className="min-w-0 truncate text-center font-sans text-[11px] font-light text-gray-dark-1 sm:text-[20px] lg:text-[26px] lg:leading-[100%]">
                    {totalQuantity}
                  </p>
                  <p className="min-w-0 truncate text-center font-sans text-[11px] font-light text-gray-dark-1 sm:text-[20px] lg:text-[26px] lg:leading-[100%]">
                    {formatAmount(itemsSubtotalSum)}
                  </p>
                  <span aria-hidden="true" />
                </div>

                {/* سطر الدفعة الأولى: 50% من الرقم الذي فوقه مباشرة في العمود الأول والعمود الثالث */}
                <div
                  className={`grid min-w-0 ${GRID_COLS} items-center gap-1 py-3.5 sm:gap-3 sm:py-4`}
                >
                  <p className="min-w-0 truncate text-right font-sans text-[12px] font-medium text-gray-dark-1 sm:text-[20px] sm:font-light lg:text-[26px] lg:leading-[100%]">
                    الدفعة الأولى
                  </p>
                  <p className="min-w-0 truncate text-center font-sans text-[11px] font-light text-gray-dark-1 sm:text-[20px] lg:text-[26px] lg:leading-[100%]">
                    {formatAmount(firstPaymentUnderPrice)}
                  </p>
                  <span aria-hidden="true" />
                  <p className="min-w-0 truncate text-center font-sans text-[11px] font-light text-gray-dark-1 sm:text-[20px] lg:text-[26px] lg:leading-[100%]">
                    {formatAmount(firstPaymentUnderTotal)}
                  </p>
                  <span aria-hidden="true" />
                </div>
              </div>
            </div>

            <div className="flex flex-col items-stretch justify-between gap-4 px-3 pt-2 sm:flex-row sm:items-center sm:px-4">
              <div className="box-border flex h-[49px] w-full max-w-[525px] items-center justify-center rounded-[44px] border border-gray-light-1 bg-background px-5">
                <p className="text-center font-sans text-[16px] font-light leading-normal tracking-normal text-[#2E7D32] sm:text-[20px]">
                  يتم دفع الدفعة الثانية عند تسليم المنتجات .
                </p>
              </div>

              <AppButton
                type="button"
                onClick={handleProceedToCheckout}
                disabled={items.length === 0}
                className="!ms-[10px] !h-[52px] !w-full !px-5 !text-[17px] !font-bold sm:!w-[280px]"
              >
                استأجر الآن
              </AppButton>
            </div>
          </>
        )}
      </section>
    </div>
  );
}