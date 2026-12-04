"use client";

import Image from "next/image";
import type { CartLineView } from "@/features/cart/hooks/use-cart";

function parseNumericPrice(price: number | string | undefined): number | null {
  if (typeof price === "number") {
    return Number.isFinite(price) ? price : null;
  }
  if (typeof price === "string") {
    const cleaned = price.replace(/[^0-9.-]/g, "");
    if (!cleaned) return null;
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

export interface CartItemRowProps {
  item: CartLineView;
  onQuantityChange: (itemId: number, quantity: number) => void;
  onRemove: (itemId: number) => void;
}

export function CartItemRow({
  item,
  onQuantityChange,
  onRemove,
}: CartItemRowProps) {
  const isServerItem = item.type === "server";
  const cartItem = isServerItem ? item.item : null;
  const guestItem = !isServerItem ? item : null;

  const itemId = isServerItem ? item.item.id : item.productId;
  const productId = isServerItem ? item.item.productId : item.productId;
  const quantity = isServerItem ? item.item.quantity : item.quantity;

  const name = isServerItem
    ? item.item.name
    : guestItem?.name || `منتج ${productId}`;

  const imageUrl = isServerItem ? cartItem?.imageUrl : guestItem?.imageUrl;

  const unitPrice = isServerItem
    ? (cartItem?.unitPrice ?? "—")
    : guestItem?.unitPrice !== undefined && guestItem?.unitPrice !== ""
      ? String(guestItem.unitPrice)
      : "—";

  const numericGuestPrice = !isServerItem
    ? parseNumericPrice(guestItem?.unitPrice)
    : null;

  const subtotal = isServerItem
    ? (cartItem?.subtotal ?? "—")
    : numericGuestPrice !== null
      ? (numericGuestPrice * quantity).toFixed(2)
      : "—";

  return (
    <div className="grid w-full min-w-0 grid-cols-[minmax(0,1.65fr)_minmax(0,0.8fr)_minmax(0,1.15fr)_minmax(0,0.95fr)_22px] items-center gap-1 px-1.5 py-3 transition-colors duration-200 hover:bg-surface-bg sm:grid-cols-[minmax(0,1.8fr)_minmax(0,0.85fr)_minmax(0,1.15fr)_minmax(0,1fr)_24px] sm:gap-2 sm:px-4 sm:py-4 lg:grid-cols-[minmax(412px,2fr)_minmax(85px,0.9fr)_151px_minmax(130px,1.1fr)_24px] lg:gap-3">
      <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5 lg:gap-3">
        <div className="relative h-10 w-11 shrink-0 overflow-hidden rounded-[10px] bg-surface-tint sm:h-14 sm:w-16 sm:rounded-[12px] lg:h-[112px] lg:w-[144px] lg:rounded-[16px]">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={name}
              fill
              unoptimized
              sizes="(max-width: 639px) 44px, (max-width: 1023px) 64px, 144px"
              className="object-cover"
            />
          ) : null}
        </div>
        <div className="cart-product-details min-w-0 flex-1">
          <h3 className="truncate font-sans text-[11px] font-bold leading-tight text-gray-dark-2 sm:text-[14px] lg:text-[20px] lg:leading-[100%]">
            {name}
          </h3>
        </div>
      </div>

      <div className="flex min-w-0 items-center justify-center text-center">
        <span className="w-full truncate font-sans text-[11px] font-light leading-tight text-gray-dark-1 sm:text-[14px] lg:text-[28px] lg:leading-[100%]">
          {unitPrice}
        </span>
      </div>

      <div className="flex min-w-0 items-center justify-center">
        <div
          dir="ltr"
          className="flex h-6 w-full max-w-[78px] items-center justify-between rounded-full border border-gray-light-1 bg-background px-1 transition-colors duration-200 hover:border-berry sm:h-7 sm:max-w-[96px] lg:h-[32px] lg:w-[151px] lg:max-w-none lg:justify-center lg:gap-[38px] lg:px-0"
        >
          <button
            type="button"
            onClick={() => onQuantityChange(itemId, quantity - 1)}
            disabled={quantity <= 1}
            aria-label="تقليل الكمية"
            className="flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center font-sans text-[14px] font-bold leading-none text-gray-dark-1 transition-colors duration-150 hover:text-berry-dark-1 disabled:cursor-not-allowed disabled:hover:text-gray-dark-1 sm:h-5 sm:w-5 sm:text-[16px] lg:h-auto lg:w-auto lg:text-[32px] lg:leading-[100%]"
          >
            −
          </button>
          <span className="min-w-0 truncate font-sans text-[11px] font-light leading-none text-gray-dark-1 sm:text-[13px] lg:text-[28px] lg:leading-[100%]">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => onQuantityChange(itemId, quantity + 1)}
            aria-label="زيادة الكمية"
            className="flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center font-sans text-[14px] font-bold leading-none text-gray-dark-1 transition-colors duration-150 hover:text-berry-dark-1 active:text-berry sm:h-5 sm:w-5 sm:text-[16px] lg:h-auto lg:w-auto lg:text-[32px] lg:leading-[100%]"
          >
            +
          </button>
        </div>
      </div>

      <div className="flex min-w-0 items-center justify-center text-center">
        <span className="w-full truncate font-sans text-[11px] font-light leading-tight text-gray-dark-2 sm:text-[14px] lg:text-[28px] lg:leading-[100%]">
          {subtotal}
        </span>
      </div>

      <div className="flex min-w-0 items-center justify-center">
        <button
          type="button"
          onClick={() => onRemove(itemId)}
          aria-label={`حذف ${name}`}
          className="relative flex h-6 w-5 shrink-0 items-center justify-center text-gray-dark-1 transition-colors duration-150 hover:text-danger sm:h-7 sm:w-6 lg:h-8"
        >
          <span
            aria-hidden="true"
            className="inline-block h-3.5 w-3.5 shrink-0 bg-current sm:h-4 sm:w-4 lg:h-[37px] lg:w-[28px] lg:translate-x-5"
            style={{
              WebkitMask:
                "url('/icons/famicons_trash-outline.svg') no-repeat center / contain",
              mask: "url('/icons/famicons_trash-outline.svg') no-repeat center / contain",
            }}
          />
        </button>
      </div>
    </div>
  );
}