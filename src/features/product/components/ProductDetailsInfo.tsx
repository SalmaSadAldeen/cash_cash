"use client";

import * as React from "react";
import { CalendarDays, Minus, Plus, ShoppingCart } from "lucide-react";

import { useProductSelection } from "@/features/product/hooks/useProductSelection";
import type { Product } from "@/features/product/types/product.types";
import { AppButton } from "@/shared/components/ui/app-button";

interface ProductDatePickerInputProps {
  value: string;
  onChange: (value: string) => void;
  minDate?: string; // YYYY-MM-DD
  placeholder?: string;
  hasError?: boolean;
  ariaInvalid?: boolean;
  ariaDescribedBy?: string;
  ariaLabel?: string;
  className?: string;
}

function toIsoDate(ddMmYyyy: string): string {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(ddMmYyyy.trim());
  if (!match) return "";
  const [, day, month, year] = match;
  return `${year}-${month}-${day}`;
}

function toDisplayDate(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return "";
  const [, year, month, day] = match;
  return `${day}/${month}/${year}`;
}

function getLocalTodayIso(): string {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function ProductDatePickerInput({
  value,
  onChange,
  minDate,
  placeholder = "dd/mm/yyyy",
  hasError = false,
  ariaInvalid,
  ariaDescribedBy,
  ariaLabel,
  className = "",
}: ProductDatePickerInputProps) {
  const nativeDateRef = React.useRef<HTMLInputElement | null>(null);
  const todayIso = React.useMemo(() => getLocalTodayIso(), []);

  const effectiveMin =
    minDate && todayIso
      ? minDate > todayIso
        ? minDate
        : todayIso
      : minDate || todayIso;

  function openCalendar() {
    const input = nativeDateRef.current;
    if (!input) return;

    try {
      if (typeof input.showPicker === "function") {
        input.showPicker();
        return;
      }
    } catch {
      // Fallback if showPicker is blocked by browser/state
    }

    input.focus({ preventScroll: true });
    input.click();
  }

  function handleNativeChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.value;
    if (!selected) return;
    if (effectiveMin && selected < effectiveMin) return;
    onChange(toDisplayDate(selected));
  }

  return (
    <div className="relative block w-full">
      <button
        type="button"
        onClick={openCalendar}
        aria-label="فتح التقويم"
        className="absolute top-1/2 right-4 z-10 -translate-y-1/2 cursor-pointer text-gray transition-colors hover:text-berry"
      >
        <CalendarDays className="h-4 w-4" aria-hidden="true" />
      </button>

      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`flex h-12 w-full items-center rounded-full border bg-background pr-11 pl-4 text-right text-[16px] text-gray-dark-2 outline-none ring-0 shadow-none transition-colors duration-200 placeholder:text-gray focus:border-berry-light-2 ${
          hasError ? "border-danger" : "border-gray-light-2"
        } ${className}`}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        aria-label={ariaLabel}
      />

      <input
        ref={nativeDateRef}
        type="date"
        aria-label={ariaLabel}
        autoComplete="off"
        tabIndex={-1}
        min={effectiveMin || undefined}
        value={toIsoDate(value)}
        onChange={handleNativeChange}
        className="pointer-events-none absolute top-1/2 right-3 h-8 w-8 -translate-y-1/2 opacity-0"
      />
    </div>
  );
}

type ProductDetailsInfoProps = {
  product: Product;
  className?: string;
};

export function ProductDetailsInfo({
  product,
  className = "",
}: ProductDetailsInfoProps) {
  const [selectedDate, setSelectedDate] = React.useState("");

  const {
    selectedColor,
    selectedCapacity,
    notes,
    setSelectedColor,
    setSelectedCapacity,
    setNotes,
    quantity,
    setQuantity,
    maxStock,
    handleAddToCart,
    handleRentNow,
  } = useProductSelection(product);

  const orderedCapacities = [...product.capacities].reverse();
  const isOutOfStock = product.stock === 0 || product.isActive === false;
  const todayIso = new Date().toLocaleDateString("en-CA");

  return (
    <section className={`my-4 min-w-0 text-right ${className}`} dir="rtl">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-[32px] font-bold leading-[100%] text-gray-dark-2">
          {product.title}
        </h1>
        {product.category ? (
          <span className="rounded-full bg-background px-3 py-1 text-[12px] font-bold text-amber-dark-1">
            {product.category}
          </span>
        ) : null}
      </div>

      {product.description ? (
        <p className="mt-3 border-b border-[#B1B1B1] pb-3 text-[20px] leading-[1.5] text-gray-dark-1">
          {product.description}
        </p>
      ) : null}

      <div className="mt-5 flex items-center gap-6">
        <label className="shrink-0 text-[20px] font-bold text-gray-dark-2">
          تاريخ الحجز
        </label>
        <div className="w-full max-w-[308px]">
          <ProductDatePickerInput
            value={selectedDate}
            onChange={setSelectedDate}
            minDate={todayIso}
            placeholder="dd/mm/yyyy"
            ariaLabel="تاريخ الحجز"
          />
        </div>
      </div>

      {product.colors.length > 0 ? (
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
      ) : null}

      <div className="mt-5">
        <h2 className="text-[20px] font-bold text-gray-dark-2">
          {product.kind === "single" ? "العدد" : "عدد الاشخاص"}
        </h2>
        {product.kind === "single" ? (
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <div
              role="group"
              aria-label="الكمية"
              className="inline-flex h-10 items-center overflow-hidden rounded-full border border-gray-light-2 bg-background"
            >
              <AppButton
                type="button"
                disabled={isOutOfStock || quantity <= 1}
                onClick={() => setQuantity(quantity - 1)}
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
                disabled={isOutOfStock || quantity >= maxStock}
                onClick={() => setQuantity(quantity + 1)}
                className="!h-full !w-10 !min-w-0 !shrink-0 !rounded-none !border-0 !bg-transparent !px-0 !text-gray-dark-2 hover:!bg-amber-light-2 active:!bg-amber-light-2"
                aria-label="زيادة العدد"
              >
                <Plus className="h-4 w-4" />
              </AppButton>
            </div>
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

      {product.kind !== "single" && product.packageItems.length > 0 && (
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

      <div className="mt-5">
        <h2 className="text-[20px] font-bold text-gray-dark-2">
          ملاحظات{" "}
          <span className="text-[14px] font-normal text-gray">(اختياري)</span>
        </h2>
        <input
          value={notes}
          aria-label="ملاحظات الحجز"
          onChange={(event) => setNotes(event.target.value)}
          placeholder="اريد اضافة حرف الراء والباء بطريقة مناسبة على الكوشة"
          className="mt-4 h-12 w-full rounded-full border border-gray-light-2 bg-background px-5 text-[16px] text-gray-dark-2 outline-none transition-colors duration-200 placeholder:text-gray focus:border-berry-light-2"
        />
      </div>

      <div className="mt-5">
        <div className="flex flex-wrap items-center justify-between gap-4 text-[20px] font-bold leading-[1.5]">
          <p className="text-gray-dark-2">
            <span className="text-[26px] font-bold text-berry">
              {product.priceRaw ?? product.price} {product.currency}
            </span>
          </p>
        </div>
      </div>

      <div className="mt-5 flex gap-3">
        <AppButton
          type="button"
          variant="outline"
          disabled={isOutOfStock}
          onClick={handleAddToCart}
          className="!h-12 !w-auto !min-w-0 !flex-1 !rounded-[24px] !border-berry !bg-transparent !px-4 !text-[16px] !font-bold !text-berry hover:!bg-berry/5 active:!bg-berry/10"
        >
          <span className="flex items-center justify-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            {isOutOfStock ? "غير متوفر" : "إضافة للسلة"}
          </span>
        </AppButton>
        <AppButton
          type="button"
          disabled={isOutOfStock}
onClick={() => handleRentNow({ deliveryDate: selectedDate, notes })}
          className="!h-12 !w-auto !min-w-0 !flex-1 !rounded-[24px] !px-4 !text-[16px] !font-bold"
        >
          استأجر الآن
        </AppButton>
      </div>
    </section>
  );
}
