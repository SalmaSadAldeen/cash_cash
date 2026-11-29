"use client";

import { useState } from "react";
import { Calendar, Minus, Plus, ShoppingCart } from "lucide-react";

import { useProductSelection } from "@/features/product/hooks/useProductSelection";
import type { Product } from "@/features/product/types/product.types";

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
        <span className="rounded-full bg-amber px-3 py-1 text-[12px] font-bold text-primary-foreground">
          {product.kind === "single" ? "قطعة" : product.kind === "package" ? "بكج" : "ثيم"}
        </span>
      </div>

      <p className="mt-3 border-b border-gray-light-2 pb-3 text-[20px] leading-[1.5] text-gray-dark-1">
        {product.subtitle}
      </p>

      {/* التاريخ */}
      <div className="mt-5 flex items-center gap-6">
        <label
          htmlFor="product-date"
          className="text-[16px] font-bold text-gray-dark-2"
        >
          التاريخ
        </label>
        <div className="relative flex items-center">
          <input
            id="product-date"
            type="date"
            value={selectedDate}
            onChange={(event) => setSelectedDate(event.target.value)}
            className="h-10 rounded-full border border-berry bg-background px-4 pr-10 text-[16px] text-gray-dark-1 outline-none transition-colors duration-200 hover:border-berry-dark-1 focus:border-berry"
          />
          <Calendar
            className="pointer-events-none absolute right-3.5 h-4 w-4 text-gray"
            aria-hidden="true"
          />
        </div>
      </div>

      {/* الألوان */}
      <div className="mt-5">
        <h2 className="text-[16px] font-bold text-gray-dark-2">الألوان</h2>
        <div className="mt-4 flex gap-3">
          {product.colors.map((color) => {
            const isSelected = selectedColor?.name === color.name;

            return (
              <button
                key={color.name}
                type="button"
                onClick={() => setSelectedColor(color)}
                className="relative h-6 w-6 rounded-full border border-gray-light-2 transition-transform duration-200 hover:scale-110"
                style={{ backgroundColor: color.value }}
                aria-label={color.label}
                aria-pressed={isSelected}
              >
                {isSelected ? (
                  <span className="absolute inset-0 m-auto h-2 w-2 rounded-full bg-background shadow-[0_0_0_2px_var(--color-berry)]" />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* عدد الأشخاص */}
      <div className="mt-5">
        <h2 className="text-[16px] font-bold text-gray-dark-2">
          {product.kind === "single" ? "العدد" : "عدد الاشخاص"}
        </h2>
        {product.kind === "single" ? (
          <div className="mt-4 inline-flex h-10 items-center overflow-hidden rounded-full border border-gray-light-2 bg-background">
            <button
              type="button"
              onClick={() => setQuantity((current) => Math.max(1, current - 1))}
              className="flex h-full w-10 items-center justify-center text-gray-dark-2 transition-colors duration-150 hover:bg-amber-light-2"
              aria-label="تقليل العدد"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="min-w-10 text-center text-[16px] font-bold text-gray-dark-2">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((current) => current + 1)}
              className="flex h-full w-10 items-center justify-center text-gray-dark-2 transition-colors duration-150 hover:bg-amber-light-2"
              aria-label="زيادة العدد"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="mt-4 flex flex-wrap gap-3">
            {orderedCapacities.map((capacity) => {
              const isSelected = selectedCapacity === capacity;
              return (
                <button
                  key={capacity}
                  type="button"
                  onClick={() => setSelectedCapacity(capacity)}
                  className={`rounded-full border px-4 py-2 text-[16px] transition-colors duration-150 ${
                    isSelected
                      ? "border-berry bg-berry text-primary-foreground"
                      : "border-gray-light-2 bg-background text-gray-dark-1 hover:border-berry"
                  }`}
                  aria-pressed={isSelected}
                >
                  {capacity}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {product.kind !== "single" && (
        <div className="mt-5">
          <h2 className="text-[16px] font-bold text-gray-dark-2">
            محتويات البكج
          </h2>
          <dl className="mt-4 grid grid-cols-2 gap-x-8 gap-y-4">
            {product.packageItems.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-start gap-3 text-right text-[16px] leading-[1.5]"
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
        <h2 className="text-[16px] font-bold text-gray-dark-2">
          ملاحظات{" "}
          <span className="text-[12px] font-normal text-gray">(اختياري)</span>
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
        <div className="flex flex-wrap items-center justify-between gap-4 text-[16px] font-bold leading-[1.5]">
          <p className="text-gray-dark-2">
            السعر :{" "}
            <span
              className={
                product.kind === "single"
                  ? "font-bold text-blue-600"
                  : "text-amber"
              }
            >
              {product.price} {product.currency}
            </span>
          </p>
          <p className="text-gray-dark-2">
            التأمين :{" "}
            <span
              className={
                product.kind === "single"
                  ? "font-bold text-blue-600"
                  : "text-berry"
              }
            >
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
        <button
          type="button"
          onClick={handleAddToCart}
          className="h-[48px] flex-1 cursor-pointer rounded-[24px] border border-berry bg-transparent px-4 text-[16px] font-bold text-berry transition-colors duration-150 hover:bg-berry/5 active:bg-berry/10"
        >
          <span className="flex items-center justify-center gap-2 ">
            <ShoppingCart className="h-5 w-5" />
            إضافة للسلة
          </span>
        </button>
        <button
          type="button"
          onClick={handleRentNow}
          className="h-[48px] flex-1 cursor-pointer rounded-[24px] bg-berry px-4 text-[16px] font-bold text-primary-foreground transition-colors duration-150 hover:bg-berry-dark-1 active:bg-berry-dark-2"
        >
          استأجر الآن
        </button>
      </div>
    </section>
  );
}