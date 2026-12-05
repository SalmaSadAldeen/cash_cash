import { z } from "zod";
import { apiClient } from "@/shared/lib/api-client";
import type {
  Product,
  ProductReview,
  ProductReviewsResult,
} from "@/features/product/types/product.types";

const apiReviewSchema = z.object({
  id: z.union([z.number(), z.string()]),
  authorName: z.string().optional(),
  author: z.string().optional(),
  rating: z.number(),
  comment: z.string().nullable().optional(),
  createdAt: z.string().optional(),
});

const reviewsResponseSchema = z.union([
  z.object({
    data: z.array(apiReviewSchema),
    meta: z
      .object({
        averageRating: z.number().nullable().optional(),
      })
      .optional(),
  }),
  z.array(apiReviewSchema),
]);

const apiProductSchema = z.object({
  id: z.union([z.number(), z.string()]),
  name: z.string().optional(),
  title: z.string().optional(),
  description: z.string().optional(),
  category: z.string().nullable().optional(),
  productType: z.string().nullable().optional(),
  themes: z.array(z.unknown()).optional(),
  price: z.union([z.string(), z.number()]).nullable().optional(),
  stock: z.number().nullable().optional(),
  images: z.array(z.string()).nullable().optional(),
  imageUrl: z.string().nullable().optional(),
  isActive: z.boolean().nullable().optional(),
});

const productResponseSchema = z.union([
  z.object({ data: apiProductSchema }),
  apiProductSchema,
]);

const productsListResponseSchema = z.union([
  z.object({ data: z.array(apiProductSchema) }),
  z.array(apiProductSchema),
]);

const createReviewPayloadSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(1).max(2000),
});

function mapApiProductToProduct(
  raw: z.infer<typeof apiProductSchema>,
  averageRating = 0
): Product {
  const numericPrice =
    typeof raw.price === "number" ? raw.price : Number(raw.price ?? 0);
  const images =
    raw.images && raw.images.length > 0
      ? raw.images
      : raw.imageUrl
        ? [raw.imageUrl]
        : [];
  const name = raw.name ?? raw.title ?? "";

  return {
    id: String(raw.id),
    name,
    title: name,
    subtitle: raw.description ?? "",
    description: raw.description ?? "",
    images,
    imageUrl: raw.imageUrl ?? images[0] ?? null,
    cardImage: images[0],
    kind: "single",
    isActive: raw.isActive ?? true,
    stock: typeof raw.stock === "number" ? raw.stock : 0,
    colors: [],
    capacities: [],
    packageItems: [],
    deposit: 0,
    price: Number.isFinite(numericPrice) ? numericPrice : 0,
    priceRaw: raw.price != null ? String(raw.price) : undefined,
    currency: "SYP",
    rating: averageRating,
    category: raw.category ?? raw.productType ?? "",
    productType: raw.productType ?? undefined,
  };
}

export async function fetchProductDetails(
  productId: string,
  signal?: AbortSignal
): Promise<Product> {
  const response = await apiClient.get(
    `/products/${encodeURIComponent(productId)}`,
    { signal }
  );
  const parsed = productResponseSchema.safeParse(response.data);
  if (!parsed.success) {
    throw new Error("Invalid product details response format");
  }

  const raw = "data" in parsed.data ? parsed.data.data : parsed.data;
  return mapApiProductToProduct(raw);
}

export async function fetchRelatedProducts(
  currentProductId: string,
  productType?: string,
  signal?: AbortSignal
): Promise<Product[]> {
  const response = await apiClient.get("/products", {
    signal,
    params: {
<<<<<<< HEAD
      limit: 10,
      ...(category ? { category } : {}),
=======
      limit: 6,
      ...(productType ? { productType } : {}),
>>>>>>> feature/cart-refinements
    },
  });

  const parsed = productsListResponseSchema.safeParse(response.data);
  if (!parsed.success) {
    throw new Error("Invalid products list response format");
  }

  const list = Array.isArray(parsed.data) ? parsed.data : parsed.data.data;
  return list
    .map((item) => mapApiProductToProduct(item))
    .filter((item) => item.id !== String(currentProductId))
    .slice(0, 4);
}

export async function fetchProductReviews(
  productId: string,
  signal?: AbortSignal
): Promise<ProductReviewsResult> {
  const response = await apiClient.get(
    `/products/${encodeURIComponent(productId)}/reviews`,
    { signal }
  );
  const parsed = reviewsResponseSchema.safeParse(response.data);
  if (!parsed.success) {
    throw new Error("Invalid product reviews response format");
  }

  const list = Array.isArray(parsed.data) ? parsed.data : parsed.data.data;
  const averageRating =
    !Array.isArray(parsed.data) &&
    typeof parsed.data.meta?.averageRating === "number"
      ? parsed.data.meta.averageRating
      : undefined;

  return {
    averageRating,
    reviews: list.map((item, idx) => ({
      id: String(item.id ?? `review-${idx + 1}`),
      author: item.authorName ?? item.author ?? "",
      rating: item.rating,
      comment: item.comment ?? "",
      createdAt: item.createdAt,
    })),
  };
}

export async function createProductReview(
  productId: string,
  payload: { rating: number; comment: string }
): Promise<ProductReview> {
  const validPayload = createReviewPayloadSchema.parse(payload);
  const response = await apiClient.post(
    `/products/${encodeURIComponent(productId)}/reviews`,
    validPayload
  );

  const rawData =
    response.data &&
    typeof response.data === "object" &&
    "data" in response.data
      ? response.data.data
      : response.data;

  const parsed = apiReviewSchema.safeParse(rawData);
  if (!parsed.success) {
    throw new Error("Invalid review creation response format");
  }

  return {
    id: String(parsed.data.id),
    author: parsed.data.authorName ?? parsed.data.author ?? "",
    rating: parsed.data.rating,
    comment: parsed.data.comment ?? validPayload.comment,
    createdAt: parsed.data.createdAt,
  };
}
