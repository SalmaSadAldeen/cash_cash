"use client";

import { useQuery } from "@tanstack/react-query";
import {
  getProductsApi,
  type Product,
} from "@/features/products/api/products.api";
import type { AssistantProduct } from "./use-occasion-assistant";

function mapProductToAssistant(product: Product): AssistantProduct {
  const raw = product as unknown as Record<string, unknown>;

  const slug =
    typeof raw.slug === "string"
      ? raw.slug
      : typeof raw.imageSlug === "string"
        ? raw.imageSlug
        : undefined;

  const category =
    typeof raw.category === "string"
      ? raw.category
      : raw.category && typeof raw.category === "object" && "name" in raw.category
        ? String((raw.category as { name?: unknown }).name ?? "")
        : undefined;

  const themeCodes = Array.isArray(raw.themeCodes)
    ? raw.themeCodes.map(String)
    : undefined;

  return {
    id: String(raw.id ?? ""),
    slug,
    name: String(raw.name ?? ""),
    category,
    price:
      typeof raw.price === "string" || typeof raw.price === "number"
        ? raw.price
        : undefined,
    themeCodes,
    description:
      typeof raw.description === "string" ? raw.description : undefined,
  };
}

export function useAssistantCatalog(enabled: boolean) {
  const query = useQuery({
    queryKey: ["assistant-catalog"],
    queryFn: ({ signal }) => getProductsApi({ page: 1, limit: 50 }, signal),
    enabled,
    staleTime: 5 * 60_000,
    gcTime: 15 * 60_000,
    retry: 1,
  });

  const catalogProducts: AssistantProduct[] = (query.data?.data ?? []).map(
    mapProductToAssistant,
  );

  return {
    catalogProducts,
    isLoadingCatalog: query.isLoading,
  };
}