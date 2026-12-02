"use client";

import Image from "next/image";
import { Trash2 } from "lucide-react";
import type { CartLineView } from "@/features/cart/hooks/use-cart";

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
  const itemId = isServerItem ? item.item.id : item.productId;
  const productId = isServerItem ? item.item.productId : item.productId;
  const quantity = isServerItem ? item.item.quantity : item.quantity;
  const name = isServerItem ? item.item.name : `منتج ${productId}`;
  const imageUrl = cartItem?.imageUrl;
  const unitPrice = cartItem?.unitPrice ?? "—";
  const subtotal = cartItem?.subtotal ?? "—";

  return (
    <div className="grid min-w-[774px] grid-cols-[minmax(352px,2fr)_minmax(85px,0.9fr)_151px_minmax(130px,1.1fr)_24px] items-center gap-2 py-4 transition-colors duration-200 hover:bg-surface-bg sm:min-w-[794px] sm:gap-3 sm:grid-cols-[minmax(356px,2fr)_minmax(85px,0.9fr)_151px_minmax(130px,1.1fr)_24px] lg:min-w-[850px] lg:grid-cols-[minmax(412px,2fr)_minmax(85px,0.9fr)_151px_minmax(130px,1.1fr)_24px]">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <div className="relative h-[72px] w-[88px] shrink-0 overflow-hidden rounded-[16px] bg-surface-tint lg:h-[112px] lg:w-[144px]">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={name}
              fill
              unoptimized
              sizes="88px"
              className="object-cover"
            />
          ) : null}
        </div>
        <div className="cart-product-details">
          <h3 className="truncate font-sans text-[20px] font-bold leading-[100%] text-gray-dark-2">
            {name}
          </h3>
        </div>
      </div>

      <div className="flex flex-col items-center gap-2 text-center">
        <span className="font-sans text-[28px] font-light leading-[100%] text-gray-dark-1">
          {unitPrice}
        </span>
      </div>

      <div dir="ltr" className="flex h-[32px] w-[151px] items-center justify-center gap-[38px] rounded-full border border-gray-light-1 bg-background transition-colors duration-200 hover:border-berry">
        <button
          type="button"
          onClick={() => onQuantityChange(itemId, quantity - 1)}
          disabled={quantity <= 1}
          aria-label="تقليل الكمية"
          className="cursor-pointer font-sans text-[32px] font-bold leading-[100%] text-gray-dark-1 transition-colors duration-150 hover:text-berry-dark-1 disabled:cursor-not-allowed disabled:hover:text-gray-dark-1"
        >
          −
        </button>
        <span className="font-sans text-[28px] font-light leading-[100%] text-gray-dark-1">
          {quantity}
        </span>
        <button
          type="button"
          onClick={() => onQuantityChange(itemId, quantity + 1)}
          aria-label="زيادة الكمية"
          className="font-sans text-[32px] font-bold leading-[100%] text-gray-dark-1 transition-colors duration-150 hover:text-berry-dark-1 active:text-berry"
        >
          +
        </button>
      </div>

      <div className="flex flex-col items-center gap-2 text-center">
        <span className="font-sans text-[28px] font-light leading-[100%] text-gray-dark-2">
          {subtotal}
        </span>
      </div>

      <button
        type="button"
        onClick={() => onRemove(itemId)}
        aria-label={`حذف ${name}`}
        className="relative flex h-8 w-6 items-center justify-center text-gray-dark-1 transition-colors duration-150 hover:text-danger"
      >
        <Trash2
          className="h-[37px] w-[28px] shrink-0 translate-x-5"
          strokeWidth={1.5}
          preserveAspectRatio="none"
          aria-hidden="true"
        />
      </button>
    </div>
  );
}