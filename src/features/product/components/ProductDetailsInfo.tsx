"use client";

import { useState } from "react";
import { Minus, Plus, ShoppingCart } from "lucide-react";

import { useProductSelection } from "@/features/product/hooks/useProductSelection";
import type { Product } from "@/features/product/types/product.types";
import { AppButton } from "@/shared/components/ui/app-button";

type ProductDetailsInfoProps = {
  product: Product;
  className?: string;
};

export function ProductDetailsInfo({
  product,
  className = "",
}: ProductDetailsInfoProps) {
  const [selectedDate, setSelectedDate] = useState("2025-06-19");

  const {
    selectedColor,
    selectedCapacity,
    notes,
    setSelectedColor,
    setSelectedCapacity,
    setNotes,
    quantity,
    setQuantity,
    handleAddToCart,
    handleRentNow,
  } = useProductSelection(product);

  const orderedCapacities = [...product.capacities].reverse();

  return (
    <section className={`min-w-0 text-right ${className}`} dir="rtl">
      {/* العنوان وبادج التصنيف */}
      <div className="flex items-center gap-3">
        <h1 className="text-[32px] font-bold leading-[100%] text-gray-dark-2">
          {product.title}
        </h1>
        <span className="rounded-full bg-background px-3 py-1 text-[12px] font-bold text-amber-dark-1">
          {product.kind === "single" ? "قطعة" : "بكج"}
        </span>
      </div>

      <p className="mt-3 border-b border-white pb-3 text-[20px] leading-[1.5] text-gray-dark-1">
        {product.subtitle}
      </p>

      {/* التاريخ */}
      <div className="mt-5 flex items-center gap-6">
        <label
          htmlFor="product-date"
          className="shrink-0 text-[20px] font-bold text-gray-dark-2"
        >
          تاريخ الحجز
        </label>
        <div className="relative flex min-w-0 flex-1 items-center">
          <input
            id="product-date"
            type="date"
            value={selectedDate}
            onChange={(event) => setSelectedDate(event.target.value)}
            className="h-12 w-full max-w-[308px] rounded-full border border-gray-light-1 bg-background px-4 text-[16px] text-gray-dark-1 outline-none transition-colors duration-200 hover:border-berry focus:border-berry"
          />
        </div>
      </div>

      {/* الألوان */}
      <div className="mt-5">
        <h2 className="text-[20px] font-bold text-gray-dark-2">الألوان</h2>
        <div className="mt-4 flex gap-3">
          {product.colors.map((color) => {
            const isSelected = selectedColor?.name === color.name;

            return (
              <AppButton
                key={color.name}
                type="button"
                variant="outline"
                onClick={() => setSelectedColor(color)}
                className="!relative !h-10 !w-10 !min-w-0 !rounded-full !border-gray-light-2 !p-0 !text-transparent !transition-transform hover:!scale-110"
                style={{ backgroundColor: color.value }}
                aria-label={color.label}
                aria-pressed={isSelected}
              >
                {isSelected ? (
                  <span className="absolute inset-0 m-auto h-2 w-2 rounded-full bg-background shadow-[0_0_0_2px_var(--color-berry)]" />
                ) : null}
              </AppButton>
            );
          })}
        </div>
      </div>

      {/* عدد الأشخاص */}
      <div className="mt-5">
        <h2 className="text-[20px] font-bold text-gray-dark-2">
          {product.kind === "single" ? "العدد" : "عدد الاشخاص"}
        </h2>
        {product.kind === "single" ? (
          <div className="mt-4 inline-flex h-10 items-center overflow-hidden rounded-full border border-gray-light-2 bg-background">
            <AppButton
              type="button"
              onClick={() => setQuantity((current) => Math.max(1, current - 1))}
              className="!h-full !w-10 !min-w-0 !shrink-0 !rounded-none !border-0 !bg-transparent !px-0 !text-gray-dark-2 hover:!bg-amber-light-2 active:!bg-amber-light-2"
              aria-label="تقليل العدد"
            >
              <Minus className="h-4 w-4" />
            </AppButton>
            <span className="min-w-10 text-center text-[20px] font-bold text-gray-dark-2">
              {quantity}
            </span>
            <AppButton
              type="button"
              onClick={() => setQuantity((current) => current + 1)}
              className="!h-full !w-10 !min-w-0 !shrink-0 !rounded-none !border-0 !bg-transparent !px-0 !text-gray-dark-2 hover:!bg-amber-light-2 active:!bg-amber-light-2"
              aria-label="زيادة العدد"
            >
              <Plus className="h-4 w-4" />
            </AppButton>
          </div>
        ) : (
          <div className="mt-4 flex flex-wrap gap-3">
            {orderedCapacities.map((capacity) => {
              const isSelected = selectedCapacity === capacity;
              return (
                <AppButton
                  key={capacity}
                  type="button"
                  variant="outline"
                  onClick={() => setSelectedCapacity(capacity)}
                  className={`!h-auto !w-auto !min-w-0 !rounded-full !px-4 !py-2 !text-[20px] !font-normal !transition-colors hover:!bg-background ${
                    isSelected
                      ? "!border-amber-dark-1 !bg-background !text-amber-dark-1"
                      : "!border-gray-light-2 !bg-background !text-amber-dark-1 hover:!border-amber-dark-1"
                  }`}
                  aria-pressed={isSelected}
                >
                  {capacity}
                </AppButton>
              );
            })}
          </div>
        )}
      </div>

      {product.kind !== "single" && (
        <div className="mt-5">
          <h2 className="text-[20px] font-bold text-gray-dark-2">
            محتويات البكج
          </h2>
          <dl className="mt-4 grid grid-cols-2 gap-x-8 gap-y-4">
            {product.packageItems.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-start gap-3 text-right text-[20px] leading-[1.5]"
              >
                <dt className="text-gray-dark-1">{item.name}</dt>
                <dd className="font-bold text-gray-dark-2">
                  عدد {item.count}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {/* ملاحظات (اختياري) */}
      <div className="mt-5">
        <h2 className="text-[20px] font-bold text-gray-dark-2">
          ملاحظات{" "}
          <span className="text-[14px] font-normal text-gray">(اختياري)</span>
        </h2>
        <input
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="اريد اضافة حرف الباء والياء بطريقة مناسبة على الكوشة"
          className="mt-4 h-12 w-full rounded-full border border-gray-light-2 bg-background px-5 text-[16px] text-gray-dark-2 outline-none transition-colors duration-200 placeholder:text-gray focus:border-berry"
        />
      </div>

      {/* السعر والتأمين في سطر واحد */}
      <div className="mt-5">
        <div className="flex flex-wrap items-center justify-between gap-4 text-[20px] font-bold leading-[1.5]">
          <p className="text-gray-dark-2">
            السعر :{" "}
            <span className="text-[26px] font-bold text-berry">
              {product.price} {product.currency}
            </span>
          </p>
          <p className="text-gray-dark-2">
            التأمين :{" "}
            <span className="text-[26px] font-bold text-amber-dark-1">
              {product.deposit} {product.currency}
            </span>
          </p>
        </div>

        <div className="mt-4 w-full rounded-full border border-gray-light-2 bg-background px-5 py-3 text-center text-[16px] font-bold leading-[1.5] text-success">
          يتم استرداد المبلغ خلال 24 ساعة من إعادة البكج
        </div>
      </div>

      {/* الأزرار: إضافة للسلة يميناً واستأجر الآن يساراً */}
      <div className="mt-5 flex gap-3">
        <AppButton
          type="button"
          variant="outline"
          onClick={handleAddToCart}
          className="!h-12 !w-auto !min-w-0 !flex-1 !rounded-[24px] !border-berry !bg-transparent !px-4 !text-[16px] !font-bold !text-berry hover:!bg-berry/5 active:!bg-berry/10"
        >
          <span className="flex items-center justify-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            إضافة للسلة
          </span>
        </AppButton>
        <AppButton
          type="button"
          onClick={handleRentNow}
          className="!h-12 !w-auto !min-w-0 !flex-1 !rounded-[24px] !px-4 !text-[16px] !font-bold"
        >
          استأجر الآن
        </AppButton>
      </div>
    </section>
  );
}