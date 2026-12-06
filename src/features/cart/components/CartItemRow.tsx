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
  isMaxReached?: boolean;
}

export function CartItemRow({
  item,
  onQuantityChange,
  onRemove,
  isMaxReached = false,
}: CartItemRowProps) {
  const isServerItem = item.type === "server";
  const cartItem = isServerItem ? item.item : null;
  const guestItem = !isServerItem ? item : null;

  const itemId = isServerItem ? item.item.id : item.productId;
  const productId = isServerItem ? item.item.productId : item.productId;
  const quantity = isServerItem ? item.item.quantity : item.quantity;

  const rawItemRecord = (
    isServerItem ? item.item : item
  ) as unknown as Record<string, unknown>;
  const rawKind =
    typeof rawItemRecord.kind === "string"
      ? rawItemRecord.kind
      : typeof rawItemRecord.type === "string"
        ? rawItemRecord.type
        : undefined;

  const maxStock = [
    rawItemRecord.stock,
    rawItemRecord.availableStock,
    rawItemRecord.maxQuantity,
    rawItemRecord.maxStock,
  ].find((val): val is number => typeof val === "number" && Number.isFinite(val));

  const isPlusDisabled =
    isMaxReached ||
    (typeof maxStock === "number" && quantity >= maxStock);

  const badgeLabel =
    rawKind === "package"
      ? "بكج"
      : rawKind === "single"
        ? "قطعة"
        : null;

  const badgeStyle =
    rawKind === "package"
      ? "bg-amber text-background"
      : "bg-background text-amber border border-amber/30";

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
    <div className="grid w-full min-w-0 grid-cols-[minmax(0,1.65fr)_minmax(0,0.8fr)_minmax(0,1.1fr)_minmax(0,0.9fr)_20px] items-center gap-1 px-1.5 py-3 transition-colors duration-200 hover:bg-surface-bg sm:grid-cols-[minmax(0,2fr)_minmax(0,0.85fr)_minmax(0,1.15fr)_minmax(0,0.95fr)_24px] sm:gap-3 sm:px-4 sm:py-4 lg:grid-cols-[minmax(412px,2fr)_minmax(85px,0.9fr)_151px_minmax(130px,1.1fr)_24px] lg:gap-3">
      <div className="flex min-w-0 items-center gap-1 sm:gap-2.5 lg:gap-3">
        <div className="relative h-[46px] w-[54px] shrink-0 overflow-hidden rounded-[12px] bg-surface-tint sm:h-[65px] sm:w-[81px] sm:rounded-[16px]">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={name}
              fill
              unoptimized
              sizes="(max-width: 639px) 54px, 81px"
              className="object-cover"
            />
          ) : null}
        </div>

        <div
          dir="rtl"
          className="cart-product-details flex h-auto min-w-0 flex-1 flex-row items-center justify-start gap-1.5 p-0"
        >
          <h3 className="line-clamp-2 min-w-0 break-words font-sans text-[10px] font-bold leading-[1.2] text-gray-dark-2 sm:line-clamp-1 sm:truncate sm:text-[14px] sm:leading-tight lg:text-[20px] lg:leading-[100%]">
            {name}
          </h3>
          {badgeLabel ? (
            <span
              className={`hidden w-fit shrink-0 items-center justify-center whitespace-nowrap rounded-full px-3.5 py-1 text-xs font-bold shadow-2xs sm:inline-flex ${badgeStyle}`}
            >
              {badgeLabel}
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex min-w-0 items-center justify-center text-center">
        <span className="w-full truncate font-sans text-[11px] font-light leading-tight text-gray-dark-1 sm:text-[14px] lg:text-[24px] lg:leading-[100%]">
          {unitPrice}
        </span>
      </div>

      <div className="flex min-w-0 items-center justify-center">
        <div
          dir="ltr"
          className="flex h-6 w-full max-w-[78px] items-center justify-between rounded-[24px] border border-gray-light-1 bg-background px-1 transition-colors duration-200 hover:border-berry sm:h-7 sm:max-w-[96px] lg:h-[43px] lg:w-[156px] lg:max-w-none lg:px-[10px]"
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
          <span className="w-6 shrink-0 truncate text-center font-sans text-[11px] font-light leading-none tabular-nums text-gray-dark-1 sm:w-8 sm:text-[13px] lg:w-12 lg:text-[28px] lg:leading-[100%]">
            {quantity}
          </span>
          <button
            type="button"
            disabled={isPlusDisabled}
            onClick={() => onQuantityChange(itemId, quantity + 1)}
            aria-label="زيادة الكمية"
            className="flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center font-sans text-[14px] font-bold leading-none text-gray-dark-1 transition-colors duration-150 hover:text-berry-dark-1 active:text-berry disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:text-gray-dark-1 sm:h-5 sm:w-5 sm:text-[16px] lg:h-auto lg:w-auto lg:text-[32px] lg:leading-[100%]"
          >
            +
          </button>
        </div>
      </div>

      <div className="flex min-w-0 items-center justify-center text-center">
        <span className="w-full truncate font-sans text-[11px] font-light leading-tight text-gray-dark-2 sm:text-[14px] lg:text-[24px] lg:leading-[100%]">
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
            className="inline-block h-3.5 w-3.5 shrink-0 bg-current sm:h-4 sm:w-4 lg:h-[37px] lg:w-[37px]"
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