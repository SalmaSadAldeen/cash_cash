'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  useOccasionAssistant,
  type AssistantProduct,
} from './use-occasion-assistant';

interface OccasionAssistantWidgetProps {
  products: AssistantProduct[];
  title?: string;
  subtitle?: string;
}

const QUICK_PROMPTS = [
  'تنسيق خطوبة بورد وإضاءة دافئة',
  'استقبال مولود جديد بلمسة ناعمة',
  'زينة رمضان للضيافة والمنزل',
  'عيد ميلاد بميزانية متوسطة',
];

export function OccasionAssistantWidget({
  products,
  title = 'مساعد تنسيق كَش كِش الذكي',
  subtitle = 'اكتبي نوع المناسبة أو ميزانيتك وسأرشح لكِ الأنسب من تشكيلتنا.',
}: OccasionAssistantWidgetProps) {
  const [input, setInput] = useState('');
  const { reply, suggestedProducts, loading, error, askAssistant } =
    useOccasionAssistant(products);

async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;
    setInput('');
    await askAssistant(trimmed);
  }

  async function handleQuickPrompt(promptText: string) {
    if (loading) return;
    await askAssistant(promptText);
  }

  return (
    <section
      dir="rtl"
      aria-label={title}
      className="w-full rounded-3xl border border-stone-200/80 bg-white/95 p-5 shadow-sm backdrop-blur-sm sm:p-6"
    >
      {/* Header */}
      <div className="mb-4 flex items-start justify-between gap-3 border-b border-stone-100 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800 ring-1 ring-inset ring-amber-600/20">
            مساعد المناسبات
          </span>
          <h2 className="mt-2 text-lg font-bold tracking-tight text-stone-900 sm:text-xl">
            {title}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-stone-600">
            {subtitle}
          </p>
        </div>
      </div>

      {/* Quick Prompts */}
      <div className="mb-4 flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={loading}
            onClick={() => handleQuickPrompt(prompt)}
            className="rounded-full border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium text-stone-700 transition hover:border-amber-300 hover:bg-amber-50/70 hover:text-stone-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-2.5 sm:flex-row sm:items-center"
      >
        <label htmlFor="occasion-assistant-input" className="sr-only">
          اكتبي طلبك أو نوع المناسبة
        </label>
        <input
          id="occasion-assistant-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
          placeholder="مثال: بدي تنسيق خطوبة أو عيد ميلاد بحدود 250..."
          className="h-11 flex-1 rounded-2xl border border-stone-300 bg-white px-4 text-sm text-stone-900 placeholder:text-stone-400 transition focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10 disabled:bg-stone-50"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-2xl bg-stone-900 px-5 text-sm font-semibold text-white transition hover:bg-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-900 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-500"
        >
          {loading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              <span>جاري التنسيق...</span>
            </>
          ) : (
            <span>إرسال</span>
          )}
        </button>
      </form>

      {/* Loading State */}
      {loading && (
        <div
          role="status"
          aria-live="polite"
          className="mt-5 space-y-3 rounded-2xl border border-stone-100 bg-stone-50/80 p-4"
        >
          <div className="flex items-center gap-2 text-xs font-medium text-stone-600">
            <span className="h-2 w-2 animate-ping rounded-full bg-amber-500" />
            <span>عم يختار لكِ أنسب التنسيقات من الكتالوج...</span>
          </div>
          <div className="h-3.5 w-4/5 animate-pulse rounded-full bg-stone-200" />
          <div className="h-3.5 w-3/5 animate-pulse rounded-full bg-stone-200" />
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div
          role="alert"
          className="mt-5 flex items-start justify-between gap-3 rounded-2xl border border-red-200 bg-red-50/90 p-4 text-sm text-red-800"
        >
          <div>
            <p className="font-semibold">تعذر إتمام الطلب</p>
            <p className="mt-0.5 text-xs leading-relaxed text-red-700">
              {error}
            </p>
          </div>
          {input.trim() && (
            <button
              type="button"
              onClick={() => askAssistant(input.trim())}
              className="shrink-0 rounded-xl border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-800 transition hover:bg-red-100"
            >
              إعادة المحاولة
            </button>
          )}
        </div>
      )}

      {/* Reply & Suggested Products */}
      {!loading && !error && reply && (
        <div className="mt-5 space-y-4 rounded-2xl border border-stone-200/70 bg-stone-50/60 p-4 sm:p-5">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-amber-800">
              اقتراح المساعد
            </span>
            <p className="whitespace-pre-line text-sm leading-7 text-stone-800">
              {reply}
            </p>
          </div>

          {suggestedProducts.length > 0 && (
            <div className="border-t border-stone-200/70 pt-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wide text-stone-500">
                  منتجات مرشحة لكِ ({suggestedProducts.length})
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {suggestedProducts.map((item) => {
                  const href = `/products/${item.slug || item.id}`;
                  return (
                    <div
                      key={item.id}
                      className="group flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-4 shadow-2xs transition hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-sm"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-sm font-bold text-stone-900 transition group-hover:text-amber-900">
                            {item.name}
                          </h4>
                          {item.price !== undefined && item.price !== null && (
                            <span className="shrink-0 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-900">
                              {item.price}
                            </span>
                          )}
                        </div>

                        {item.category && (
                          <p className="mt-1 text-xs text-stone-500">
                            {item.category}
                          </p>
                        )}

                        {item.description && (
                          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-stone-600">
                            {item.description}
                          </p>
                        )}
                      </div>

                      <div className="mt-4 flex items-center justify-end border-t border-stone-100 pt-3">
                        <Link
                          href={href}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-stone-800"
                        >
                          <span>عرض المنتج</span>
                          <span aria-hidden="true">←</span>
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}