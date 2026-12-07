"use client";

import { useState } from "react";

export interface AssistantProduct {
  id: string;
  slug?: string;
  name: string;
  category?: string;
  price?: string | number;
  themeCodes?: string[];
  description?: string;
}

export function useOccasionAssistant(products: AssistantProduct[]) {
  const [reply, setReply] = useState<string>("");
  const [suggestedProducts, setSuggestedProducts] = useState<
    AssistantProduct[]
  >([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function askAssistant(message: string) {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, catalog: products }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || "تعذر الحصول على اقتراح");
      }

      const ids: string[] = Array.isArray(data.recommendedIds)
        ? data.recommendedIds
        : [];

      const matched = products.filter(
        (p) => ids.includes(p.id) || (p.slug && ids.includes(p.slug)),
      );

      setReply(data.reply || "");
      setSuggestedProducts(matched);
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ");
    } finally {
      setLoading(false);
    }
  }

  return {
    reply,
    suggestedProducts,
    loading,
    error,
    askAssistant,
  };
}