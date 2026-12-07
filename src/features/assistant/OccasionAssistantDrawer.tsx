"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Sparkles, X, Send } from "lucide-react";
import {
  useOccasionAssistant,
  type AssistantProduct,
} from "./use-occasion-assistant";

interface OccasionAssistantDrawerProps {
  open: boolean;
  onClose: () => void;
  products: AssistantProduct[];
}

const QUICK_PROMPTS = [
  "تنسيق خطوبة بورد وإضاءة دافئة",
  "استقبال مولود جديد بلمسة ناعمة",
  "زينة رمضان للضيافة والمنزل",
  "عيد ميلاد بميزانية متوسطة",
  "حفلة تخرج بألوان أنيقة وعصرية",
  "توزيعات وهدايا ضيافة فخمة",
  "جلسة عائلية أو سهرة مسائية دافئة",
  "مفاجأة زوجية أو ذكرى سنوية رومانسية",
  "تنسيق طاولة ضيافة واستقبال",
  "أفكار اقتصادية ومرتبة بأقل تكلفة",
];
function getProductHref(item: AssistantProduct): string | null {
  const id = item.id?.trim();
  if (!id) return null;
  return `/product/${encodeURIComponent(id)}`;
}

export function OccasionAssistantDrawer({
  open,
  onClose,
  products,
}: OccasionAssistantDrawerProps) {
  const router = useRouter();
  const [input, setInput] = React.useState("");
  const { reply, suggestedProducts, loading, error, askAssistant } =
    useOccasionAssistant(products);

  React.useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;
    setInput("");
    await askAssistant(trimmed);
  }

  async function handleQuickPrompt(promptText: string) {
    if (loading) return;
    setInput("");
    await askAssistant(promptText);
  }

  function handleOpenProduct(item: AssistantProduct) {
    const href = getProductHref(item);
    if (!href) return;
    router.push(href);
    window.setTimeout(() => {
      onClose();
    }, 50);
  }

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="مساعد تنسيق كَش كِش"
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col justify-between bg-surface-bg p-5 text-right shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-light-2 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-berry-dark-2/10 text-berry-dark-2">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-bold text-gray-dark-2">
                مساعد كَش كِش الذكي
              </h2>
              <p className="text-xs text-gray">
                اقتراح تنسيقات ومنتجات حسب مناسبتك
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق المساعد"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-light-2 bg-background text-gray-dark-2 transition-colors hover:bg-gray-light-2/60"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="my-4 flex-1 space-y-4 overflow-y-auto pe-1">
          {/* Quick Prompts */}
          <div className="flex flex-wrap gap-2">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={loading}
                onClick={() => handleQuickPrompt(prompt)}
                className="rounded-full border border-gray-light-2 bg-background px-3 py-1.5 text-xs font-medium text-gray-dark-2 transition hover:border-berry-dark-2 disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Loading */}
          {loading && (
            <div
              role="status"
              aria-live="polite"
              className="space-y-2.5 rounded-2xl border border-gray-light-2 bg-background p-4"
            >
              <p className="text-xs font-medium text-gray-dark-2">
                جاري اختيار أنسب التنسيقات...
              </p>
              <div className="h-3 w-4/5 animate-pulse rounded-full bg-surface-bg" />
              <div className="h-3 w-3/5 animate-pulse rounded-full bg-surface-bg" />
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div
              role="alert"
              className="rounded-2xl border border-danger/30 bg-background p-4 text-xs text-danger"
            >
              <p className="font-semibold">{error}</p>
              {input.trim() && (
                <button
                  type="button"
                  onClick={() => askAssistant(input.trim())}
                  className="mt-2.5 rounded-full bg-berry-dark-2 px-4 py-1.5 font-medium text-background"
                >
                  إعادة المحاولة
                </button>
              )}
            </div>
          )}

          {/* Reply + Suggested Products */}
          {!loading && !error && reply && (
            <div className="space-y-4 rounded-2xl border border-gray-light-2 bg-background p-4">
              <p className="whitespace-pre-line text-sm leading-7 text-gray-dark-2">
                {reply}
              </p>

              {suggestedProducts.length > 0 && (
                <div className="space-y-2.5 border-t border-gray-light-2 pt-3">
                  <p className="text-xs font-semibold text-gray">
                    منتجات مرشحة لكِ
                  </p>
                  {suggestedProducts.map((item, idx) => {
                    const href = getProductHref(item);
                    return (
                      <div
                        key={item.id || `${item.name}-${idx}`}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-gray-light-2 bg-surface-bg p-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-gray-dark-2">
                            {item.name}
                          </p>
                          {item.price !== undefined && item.price !== null && (
                            <p className="text-xs font-medium text-berry-dark-2">
                              {item.price}
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          disabled={!href}
                          onClick={() => handleOpenProduct(item)}
                          className="shrink-0 rounded-full bg-berry-dark-2 px-3.5 py-1.5 text-xs font-medium text-background transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          عرض المنتج
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 border-t border-gray-light-2 pt-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            placeholder="اكتبي مناسبتك أو ميزانيتك..."
            aria-label="رسالة المساعد الذكي"
            className="h-11 min-w-0 flex-1 rounded-full border border-gray-light-2 bg-background px-4 text-sm text-gray-dark-2 outline-none focus:border-berry-dark-2 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="إرسال"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-berry-dark-2 text-background transition hover:opacity-95 disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </aside>
    </div>
  );
}