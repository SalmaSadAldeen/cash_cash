import { getProductsApi } from "@/features/products/api/products.api"; // عدّلي المسار حسب مجلد رفيقتك

const kindCache = new Map<number, "package" | "single">();
let inFlightListRequest: Promise<void> | null = null;

async function ensureKindsLoaded(): Promise<void> {
  if (inFlightListRequest) {
    return inFlightListRequest;
  }

  inFlightListRequest = getProductsApi({ limit: 100 })
    .then((res) => {
      for (const product of res.data ?? []) {
        if (product.kind === "package" || product.kind === "single") {
          kindCache.set(product.id, product.kind);
        }
      }
    })
    .catch(() => undefined)
    .finally(() => {
      inFlightListRequest = null;
    });

  return inFlightListRequest;
}

export async function getProductKindById(
  productId: number,
): Promise<"package" | "single" | undefined> {
  if (!Number.isSafeInteger(productId) || productId <= 0) {
    return undefined;
  }

  if (kindCache.has(productId)) {
    return kindCache.get(productId);
  }

  await ensureKindsLoaded();
  return kindCache.get(productId);
}