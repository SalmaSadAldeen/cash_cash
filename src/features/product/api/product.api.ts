import { z } from "zod";
import { apiClient } from "@/shared/lib/api-client";
import { mockProduct, mockProducts } from "@/features/product/api/mockProducts";
import { mockReviews } from "@/features/product/api/mockReviews";
import type { Product, ProductReview } from "@/features/product/types/product.types";

const apiReviewSchema = z.object({
  id: z.union([z.number(), z.string()]),
  authorName: z.string().optional(),
  author: z.string().optional(),
  rating: z.number(),
  comment: z.string().nullable().optional(),
});

const reviewsResponseSchema = z.union([
  z.object({ data: z.array(apiReviewSchema) }),
  z.array(apiReviewSchema),
]);

const apiProductSchema = z.object({
  id: z.union([z.number(), z.string()]),
  name: z.string().optional(),
  title: z.string().optional(),
  description: z.string().optional(),
  category: z.string().optional(),
  price: z.union([z.string(), z.number()]).optional(),
  images: z.array(z.string()).optional(),
  imageUrl: z.string().nullable().optional(),
});

const productResponseSchema = z.union([
  z.object({ data: apiProductSchema }),
  apiProductSchema,
]);

const createReviewPayloadSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(1).max(2000),
});

export async function fetchProductDetails(
  productId: string,
  signal?: AbortSignal,
): Promise<Product> {
  const fallback =
    mockProducts.find((item) => String(item.id) === productId) ?? mockProduct;

  try {
    const response = await apiClient.get(`/products/${productId}`, { signal });
    const parsed = productResponseSchema.safeParse(response.data);
    if (!parsed.success) return fallback;

    const raw = "data" in parsed.data ? parsed.data.data : parsed.data;
    const numericPrice =
      typeof raw.price === "number" ? raw.price : Number(raw.price ?? fallback.price);

    return {
      ...fallback,
      id: String(raw.id),
      title: raw.name ?? raw.title ?? fallback.title,
      description: raw.description ?? fallback.description,
      category: raw.category ?? fallback.category,
      price: Number.isFinite(numericPrice) ? numericPrice : fallback.price,
      images:
        raw.images && raw.images.length > 0
          ? raw.images
          : raw.imageUrl
            ? [raw.imageUrl, ...fallback.images.slice(1)]
            : fallback.images,
    };
  } catch {
    return fallback;
  }
}

export async function fetchProductReviews(
  productId: string,
  initialReviews: ProductReview[] = mockReviews,
  signal?: AbortSignal,
): Promise<ProductReview[]> {
  try {
    const response = await apiClient.get(`/products/${productId}/reviews`, {
      signal,
    });
    const parsed = reviewsResponseSchema.safeParse(response.data);
    if (!parsed.success) return initialReviews;

    const list = Array.isArray(parsed.data) ? parsed.data : parsed.data.data;
    return list.map((item, idx) => ({
      id: String(item.id ?? `review-${idx + 1}`),
      author: item.authorName ?? item.author ?? "مستخدم",
      rating: item.rating,
      comment: item.comment ?? "",
    }));
  } catch {
    return initialReviews;
  }
}

export async function createProductReview(
  productId: string,
  payload: { rating: number; comment: string },
): Promise<ProductReview> {
  const validPayload = createReviewPayloadSchema.parse(payload);
  const response = await apiClient.post(
    `/products/${productId}/reviews`,
    validPayload,
  );
  const parsed = apiReviewSchema.safeParse(
    response.data && typeof response.data === "object" && "data" in response.data
      ? response.data.data
      : response.data,
  );

  if (parsed.success) {
    return {
      id: String(parsed.data.id),
      author: parsed.data.authorName ?? parsed.data.author ?? "مستخدم",
      rating: parsed.data.rating,
      comment: parsed.data.comment ?? validPayload.comment,
    };
  }

  return {
    id: `review-${Date.now()}`,
    author: "مستخدم",
    rating: validPayload.rating,
    comment: validPayload.comment,
  };
}